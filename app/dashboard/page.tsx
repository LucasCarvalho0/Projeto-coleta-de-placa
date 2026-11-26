import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  const [
    operador,
    minhasPlacasHoje,
    minhasPlacasTotal,
    minhasChavesHoje,
    minhasChavesTotal,
    totalGeralPlacas,
    totalGeralChaves,
    ultimoScanPlaca,
    ultimoScanChave,
  ] = await Promise.all([
    prisma.operator.findUnique({
      where: { id: session.userId },
      select: { id: true, nome: true, matricula: true },
    }),
    // Minhas Placas Hoje
    prisma.scan.count({
      where: {
        operadorId: session.userId,
        createdAt: { gte: hoje },
      },
    }),
    // Minhas Placas Total
    prisma.scan.count({
      where: {
        operadorId: session.userId,
      },
    }),
    // Minhas Chaves Hoje
    prisma.keyScan.count({
      where: {
        operadorId: session.userId,
        createdAt: { gte: hoje },
      },
    }),
    // Minhas Chaves Total
    prisma.keyScan.count({
      where: {
        operadorId: session.userId,
      },
    }),
    // Total Geral Placas no Sistema
    prisma.scan.count(),
    // Total Geral Chaves no Sistema
    prisma.keyScan.count(),
    // Última Placa bipada pelo operador
    prisma.scan.findFirst({
      where: { operadorId: session.userId },
      orderBy: { createdAt: 'desc' },
      select: { placa: true, chassi: true, createdAt: true },
    }),
    // Última Chave bipada pelo operador
    prisma.keyScan.findFirst({
      where: { operadorId: session.userId },
      orderBy: { createdAt: 'desc' },
      select: { placa: true, chassi: true, createdAt: true },
    }),
  ]);

  // Determinar a leitura mais recente entre placa e chave
  const dtPlaca = ultimoScanPlaca?.createdAt ? new Date(ultimoScanPlaca.createdAt).getTime() : 0;
  const dtChave = ultimoScanChave?.createdAt ? new Date(ultimoScanChave.createdAt).getTime() : 0;
  const ultimaLeitura = dtPlaca >= dtChave
    ? (ultimoScanPlaca?.createdAt?.toISOString() ?? null)
    : (ultimoScanChave?.createdAt?.toISOString() ?? null);

  return (
    <DashboardClient
      operadorNome={operador?.nome ?? session.matricula}
      operadorMatricula={operador?.matricula ?? session.matricula}
      isAdmin={session.matricula === '116221'}
      minhasPlacasHoje={minhasPlacasHoje}
      minhasPlacasTotal={minhasPlacasTotal}
      minhasChavesHoje={minhasChavesHoje}
      minhasChavesTotal={minhasChavesTotal}
      totalGeralPlacas={totalGeralPlacas}
      totalGeralChaves={totalGeralChaves}
      ultimaPlaca={ultimoScanPlaca?.placa ?? null}
      ultimoChassiPlaca={ultimoScanPlaca?.chassi ?? null}
      ultimaChavePlaca={ultimoScanChave?.placa ?? null}
      ultimaChaveChassi={ultimoScanChave?.chassi ?? null}
      ultimaLeitura={ultimaLeitura}
    />
  );
}
