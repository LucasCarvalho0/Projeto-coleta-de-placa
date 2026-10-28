import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

// GET /api/keys?placa=&chassi=&operador=&dataInicio=&dataFim=
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const placa = searchParams.get('placa') || '';
  const chassi = searchParams.get('chassi') || '';
  const operador = searchParams.get('operador') || '';
  const dataInicio = searchParams.get('dataInicio');
  const dataFim = searchParams.get('dataFim');

  const where: any = {};
  if (placa) where.placa = { contains: placa.toUpperCase(), mode: 'insensitive' };
  if (chassi) where.chassi = { contains: chassi.toUpperCase(), mode: 'insensitive' };
  if (operador) where.operador = { nome: { contains: operador, mode: 'insensitive' } };
  if (dataInicio || dataFim) {
    where.createdAt = {};
    if (dataInicio) where.createdAt.gte = new Date(dataInicio);
    if (dataFim) {
      const fim = new Date(dataFim);
      fim.setHours(23, 59, 59, 999);
      where.createdAt.lte = fim;
    }
  }

  const [keys, totalGeral] = await Promise.all([
    prisma.keyScan.findMany({
      where,
      include: { operador: { select: { nome: true, matricula: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.keyScan.count(),
  ]);

  return NextResponse.json({ keys, totalGeral });
}

