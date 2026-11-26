import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, ADMIN_MATRICULA } from '@/lib/auth';
import bcrypt from 'bcryptjs';

// GET /api/operators - Listar operadores (exclusivo para o Administrador)
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  // Apenas o Lucas (Admin) pode gerenciar usuários
  if (session.matricula !== ADMIN_MATRICULA) {
    return NextResponse.json(
      { error: 'Acesso restrito ao Administrador principal.' },
      { status: 403 }
    );
  }

  try {
    const operators = await prisma.operator.findMany({
      select: {
        id: true,
        nome: true,
        matricula: true,
        ativo: true,
        createdAt: true,
        _count: {
          select: {
            scans: true,
            keyScans: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ operators });
  } catch (error: any) {
    console.error('Erro ao listar operadores:', error);
    return NextResponse.json({ error: 'Erro ao listar operadores.' }, { status: 500 });
  }
}

// POST /api/operators - Cadastrar novo operador (exclusivo para o Administrador)
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (session.matricula !== ADMIN_MATRICULA) {
    return NextResponse.json(
      { error: 'Apenas o Administrador (Lucas) pode cadastrar novos usuários.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { nome, matricula, senha } = body;

    // Nome, Matrícula e Senha são OBRIGATÓRIOS
    if (!nome || !matricula || !senha) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios: Nome do Operador, Matrícula e Senha de Acesso.' },
        { status: 400 }
      );
    }

    const nomeLimpo = String(nome).trim();
    const matLimpa = String(matricula).trim();
    const senhaLimpa = String(senha).trim();

    if (nomeLimpo.length < 2) {
      return NextResponse.json(
        { error: 'O nome do operador deve conter ao menos 2 caracteres.' },
        { status: 400 }
      );
    }

    if (matLimpa.length < 3) {
      return NextResponse.json(
        { error: 'A matrícula deve conter ao menos 3 caracteres.' },
        { status: 400 }
      );
    }

    if (senhaLimpa.length < 4) {
      return NextResponse.json(
        { error: 'A senha deve conter no mínimo 4 caracteres.' },
        { status: 400 }
      );
    }

    // Verificar se a matrícula já existe
    const existente = await prisma.operator.findUnique({
      where: { matricula: matLimpa },
    });

    if (existente) {
      return NextResponse.json(
        { error: `A matrícula ${matLimpa} já está cadastrada no sistema.` },
        { status: 409 }
      );
    }

    // Criptografar senha
    const hashedPassword = await bcrypt.hash(senhaLimpa, 10);

    const novoOperador = await prisma.operator.create({
      data: {
        nome: nomeLimpo,
        matricula: matLimpa,
        senha: hashedPassword,
        ativo: true,
      },
      select: {
        id: true,
        nome: true,
        matricula: true,
        ativo: true,
        createdAt: true,
        _count: {
          select: {
            scans: true,
            keyScans: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        operator: novoOperador,
        mensagem: `Colaborador ${novoOperador.nome} (${novoOperador.matricula}) cadastrado com sucesso!`,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Erro ao cadastrar operador:', error);
    return NextResponse.json(
      { error: 'Erro interno ao cadastrar operador.' },
      { status: 500 }
    );
  }
}

// PATCH /api/operators - Ativar ou Inativar colaborador
export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (session.matricula !== ADMIN_MATRICULA) {
    return NextResponse.json(
      { error: 'Apenas o Administrador pode alterar o status de colaboradores.' },
      { status: 403 }
    );
  }

  try {
    const { id, ativo } = await request.json();

    if (typeof id !== 'number' || typeof ativo !== 'boolean') {
      return NextResponse.json(
        { error: 'ID do operador e status ativo são obrigatórios.' },
        { status: 400 }
      );
    }

    // Buscar operador alvo
    const operadorAlvo = await prisma.operator.findUnique({
      where: { id },
    });

    if (!operadorAlvo) {
      return NextResponse.json({ error: 'Operador não encontrado.' }, { status: 404 });
    }

    // Não permitir desativar o Administrador principal
    if (operadorAlvo.matricula === ADMIN_MATRICULA && !ativo) {
      return NextResponse.json(
        { error: 'O Administrador principal (Lucas) não pode ser inativado.' },
        { status: 400 }
      );
    }

    const atualizado = await prisma.operator.update({
      where: { id },
      data: { ativo },
      select: {
        id: true,
        nome: true,
        matricula: true,
        ativo: true,
      },
    });

    return NextResponse.json({
      success: true,
      operator: atualizado,
      mensagem: `Status de ${atualizado.nome} alterado para ${ativo ? 'Ativo' : 'Inativo'}.`,
    });
  } catch (error: any) {
    console.error('Erro ao atualizar operador:', error);
    return NextResponse.json({ error: 'Erro ao atualizar status do operador.' }, { status: 500 });
  }
}

// DELETE /api/operators - Excluir colaborador do sistema
export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (session.matricula !== ADMIN_MATRICULA) {
    return NextResponse.json(
      { error: 'Apenas o Administrador pode excluir colaboradores.' },
      { status: 403 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get('id');
    const id = idParam ? parseInt(idParam, 10) : NaN;

    if (isNaN(id)) {
      return NextResponse.json({ error: 'ID de operador inválido.' }, { status: 400 });
    }

    const operadorAlvo = await prisma.operator.findUnique({
      where: { id },
    });

    if (!operadorAlvo) {
      return NextResponse.json({ error: 'Operador não encontrado.' }, { status: 404 });
    }

    // Impedir excluir o Administrador principal
    if (operadorAlvo.matricula === ADMIN_MATRICULA) {
      return NextResponse.json(
        { error: 'O Administrador principal (Lucas) não pode ser excluído do sistema.' },
        { status: 400 }
      );
    }

    // Exclusão em transação: limpa coletas associadas antes de excluir o operador
    await prisma.$transaction([
      prisma.scan.deleteMany({ where: { operadorId: id } }),
      prisma.keyScan.deleteMany({ where: { operadorId: id } }),
      prisma.operator.delete({ where: { id } }),
    ]);

    return NextResponse.json({
      success: true,
      mensagem: `Colaborador ${operadorAlvo.nome} (${operadorAlvo.matricula}) excluído com sucesso.`,
    });
  } catch (error: any) {
    console.error('Erro ao excluir operador:', error);
    return NextResponse.json({ error: 'Erro interno ao excluir operador.' }, { status: 500 });
  }
}
