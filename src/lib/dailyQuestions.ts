import { parseDateOnly } from '@/lib/dates';

const QUESTION_EPOCH = Date.UTC(2026, 11, 1);
const MS_PER_DAY = 86_400_000;

const DAILY_QUESTIONS = [
  'Hôm nay có điều gì làm bạn vui nhất?',
  'Có món nào bạn muốn ăn cùng nhau không?',
  'Nếu được đi đâu đó cùng nhau, bạn muốn đi đâu?',
  'Có điều nhỏ nào bạn muốn kể cho người kia hôm nay không?',
  'Hôm nay bạn nhớ nhất khoảnh khắc nào?',
  'Có gì hôm nay làm bạn bật cười không?',
  'Hôm nay bạn muốn được người kia quan tâm điều gì?',
  'Dạo này có điều gì bạn muốn thử cùng nhau?',
  'Bài hát nào hợp với tâm trạng hôm nay của bạn?',
  'Hôm nay bạn muốn nghỉ ngơi theo cách nào?',
  'Có điều gì bạn thấy biết ơn hôm nay không?',
  'Nếu tối nay rảnh một tiếng, bạn muốn tụi mình làm gì?',
  'Hôm nay có chuyện gì khiến bạn bất ngờ không?',
  'Một món ăn nào làm bạn nhớ đến người kia?',
  'Có điều gì bạn muốn cùng nhau hoàn thành trong tuần này?',
  'Hôm nay bạn muốn nghe người kia kể chuyện gì?',
  'Gần đây bạn có xem hay đọc được gì hay hong?',
  'Một điều nhỏ nào làm bạn thấy được quan tâm?',
  'Nếu có một buổi hẹn thật thong thả, bạn muốn đi đâu?',
  'Hôm nay bạn muốn lưu lại điều gì?',
  'Có điều gì bạn muốn cảm ơn người kia không?',
  'Cuối tuần này bạn muốn dành thời gian thế nào?',
  'Hôm nay điều gì làm bạn thấy nhẹ lòng hơn?',
  'Có món nào bạn muốn hai đứa cùng thử lần đầu không?',
  'Dạo này bạn đang mong chờ điều gì?',
  'Nếu chọn một tấm ảnh cho hôm nay, bạn sẽ chọn ảnh nào?',
  'Có chuyện vui nào bạn chưa kịp kể cho người kia không?',
  'Hôm nay bạn muốn được nghe câu gì?',
  'Một nơi nào bạn muốn quay lại cùng nhau?',
  'Có thói quen nhỏ nào bạn muốn hai đứa cùng thử?',
  'Hôm nay bạn muốn dành lời khen nào cho người kia?',
  'Bạn muốn hỏi người kia điều gì hôm nay?',
] as const;

export function dailyQuestionForDate(questionDate: string): string {
  const { year, month, day } = parseDateOnly(questionDate);
  const dayOffset = Math.floor((Date.UTC(year, month - 1, day) - QUESTION_EPOCH) / MS_PER_DAY);
  const index = ((dayOffset % DAILY_QUESTIONS.length) + DAILY_QUESTIONS.length) % DAILY_QUESTIONS.length;
  return DAILY_QUESTIONS[index];
}
