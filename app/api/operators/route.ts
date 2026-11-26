import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import bcrypt from 'bcryptjs';

// GET /api/operators - Listar operadores e suas contagens
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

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
    return NextResponse.json({ error: 'Erro ao listar operadores' }, { status: 500 });
  }
}

// POST /api/operators - Cadastrar novo operador
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { matricula, senha, nome } = body;

    if (!matricula || !senha) {
      return NextResponse.json(
        { error: 'Matrícula e senha são campos obrigatórios' },
        { status: 400 }
      );
    }

    const matLimpa = String(matricula).trim();
    const senhaLimpa = String(senha).trim();
    const nomeLimpo = nome ? String(nome).trim() : `Operador ${matLimpa}`;

    if (senhaLimpa.length < 4) {
      return NextResponse.json(
        { error: 'A senha deve conter no mínimo 4 caracteres' },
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
      },
    });

    return NextResponse.json(
      {
        success: true,
        operator: novoOperador,
        mensagem: `Usuário ${novoOperador.nome} (${novoOperador.matricula}) cadastrado com sucesso!`,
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
