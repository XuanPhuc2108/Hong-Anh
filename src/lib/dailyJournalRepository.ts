import { supabase } from '@/lib/supabase';

export interface DailyAnswer {
  id: string;
  questionDate: string;
  userId: string;
  answer: string;
  createdAt: string;
  updatedAt: string;
}

type DailyAnswerRow = {
  id: string;
  question_date: string;
  user_id: string;
  answer: string;
  created_at: string;
  updated_at: string;
};

const DAILY_ANSWER_SELECT = 'id, question_date, user_id, answer, created_at, updated_at';

function mapDailyAnswer(row: DailyAnswerRow): DailyAnswer {
  return {
    id: row.id,
    questionDate: row.question_date,
    userId: row.user_id,
    answer: row.answer,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabaseDailyJournalRepository {
  async listAnswers(): Promise<DailyAnswer[]> {
    const { data, error } = await supabase
      .from('daily_answers')
      .select(DAILY_ANSWER_SELECT)
      .order('question_date', { ascending: false })
      .order('created_at', { ascending: true })
      .returns<DailyAnswerRow[]>();
    if (error) throw error;
    return (data ?? []).map(mapDailyAnswer);
  }

  async saveAnswer(questionDate: string, answer: string, answerId?: string): Promise<DailyAnswer> {
    const normalizedAnswer = answer.trim();
    if (!normalizedAnswer) throw new Error('Nhập câu trả lời trước khi lưu.');
    if (normalizedAnswer.length > 2000) throw new Error('Câu trả lời dài quá rồi. Rút gọn còn tối đa 2.000 ký tự nha.');

    const query = answerId
      ? supabase
        .from('daily_answers')
        .update({ answer: normalizedAnswer })
        .eq('id', answerId)
      : supabase
        .from('daily_answers')
        .upsert(
          [{ question_date: questionDate, answer: normalizedAnswer }],
          { onConflict: 'question_date,user_id', defaultToNull: false }
        );
    const { data, error } = await query
      .select(DAILY_ANSWER_SELECT)
      .maybeSingle()
      .returns<DailyAnswerRow | null>();
    if (error) throw error;
    if (!data) throw new Error('Chưa xác nhận được câu trả lời đã lưu. Tải lại rồi thử lại nha.');
    return mapDailyAnswer(data);
  }
}
