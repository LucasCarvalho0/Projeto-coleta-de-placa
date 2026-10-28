import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export interface BatchKeyItem {
  placa: string;
  chassi: string;
  modelo?: string;
  cor?: string;
  empresa?: string;
  origem?: string;
}

// POST /api/keys/batch
export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const items: BatchKeyItem[] = Array.isArray(body) ? body : body.items;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Nenhuma chave fornecida para salvar no lote.' },
        { status: 400 }
      );
    }

    // Normalizar e desduplicar dentro do próprio lote
    const validItems: BatchKeyItem[] = [];
    const seenPlacasNoLote = new Set<string>();
    const duplicadosNoLote: string[] = [];

    for (const item of items) {
      const placa = item.placa?.toUpperCase().trim();
      const chassi = item.chassi?.toUpperCase().trim();

      if (!placa || !chassi) continue;

      if (seenPlacasNoLote.has(placa)) {
        duplicadosNoLote.push(placa);
        continue;
      }

      seenPlacasNoLote.add(placa);
      validItems.push({ ...item, placa, chassi });
    }

    if (validItems.length === 0) {
      return NextResponse.json(
        { error: 'Nenhum item com placa e chassi válidos no lote.' },
        { status: 400 }
      );
    }

    // Anti-duplicidade no banco (mesmo dia)
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const todasPlacas = validItems.map((i) => i.placa);
    const jaSalvosHoje = await prisma.keyScan.findMany({
      where: {
        placa: { in: todasPlacas },
        createdAt: { gte: hoje },
      },
      select: { placa: true },
    });

    const placasJaSalvasSet = new Set(jaSalvosHoje.map((s: { placa: string }) => s.placa));
    const itensParaSalvar = validItems.filter((item) => !placasJaSalvasSet.has(item.placa));
    const itensIgnoradosDuplicadosHoje = validItems
      .filter((item) => placasJaSalvasSet.has(item.placa))
      .map((item) => item.placa);

    if (itensParaSalvar.length > 0) {
      await prisma.keyScan.createMany({
        data: itensParaSalvar.map((item) => ({
          placa: item.placa,
          chassi: item.chassi,
          modelo: item.modelo || null,
          cor: item.cor || null,
          empresa: item.empresa || null,
          origem: item.origem || 'BIP',
          operadorId: session.userId,
        })),
      });
    }

    return NextResponse.json({
      success: true,
      totalEnviado: items.length,
      totalSalvo: itensParaSalvar.length,
      totalDuplicadosHoje: itensIgnoradosDuplicadosHoje.length,
      duplicadosHoje: itensIgnoradosDuplicadosHoje,
      duplicadosNoLote,
      mensagem: `${itensParaSalvar.length} chaves gravadas com sucesso!`,
    });
  } catch (error: any) {
    console.error('Erro ao salvar lote de chaves:', error);
    return NextResponse.json(
      { error: 'Erro interno ao gravar lote de chaves.' },
      { status: 500 }
    );
  }
}

