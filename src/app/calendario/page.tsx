import type { Metadata } from 'next';
import { AniListAPI } from '@/lib/api';
import CalendarPageClient, {
  type AiringScheduleItem,
} from '@/components/anime/CalendarPageClient';

export const revalidate = 1800;

export const metadata: Metadata = {
  title: 'Calendário de Lançamentos | Anime House',
  description:
    'Confira os horários e dias de lançamento dos animes da temporada no seu fuso horário.',
};

export default async function CalendarPage() {
  let schedules: AiringScheduleItem[] = [];
  try {
    schedules = await AniListAPI.getAiringSchedule();
  } catch (error) {
    console.error('Erro ao buscar calendário no servidor:', error);
  }

  return <CalendarPageClient initialSchedules={schedules} />;
}
