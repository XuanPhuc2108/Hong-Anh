import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BookOpen, LockKeyhole, RefreshCw, Send } from 'lucide-react';
import { BotanicalAccent } from '@/components/BotanicalAccent';
import { formatDateOnly, getHcmDate } from '@/lib/dates';
import { dailyQuestionForDate } from '@/lib/dailyQuestions';
import { SupabaseDailyJournalRepository } from '@/lib/dailyJournalRepository';
import type { DailyAnswer } from '@/lib/dailyJournalRepository';
import type { CoupleIdentity, CoupleName } from '@/lib/photoLetterRepository';
import { supabase } from '@/lib/supabase';

const HISTORY_PREVIEW_COUNT = 5;
const ANSWER_LIMIT = 2000;

function getTodayKey() {
  const { year, month, day } = getHcmDate();
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function useTodayKey() {
  const [todayKey, setTodayKey] = useState(getTodayKey);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentDay = getTodayKey();
      setTodayKey((previous) => previous === currentDay ? previous : currentDay);
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return todayKey;
}

function formatUpdatedTime(timestamp: string) {
  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(timestamp));
}

function getMembers(identity: CoupleIdentity) {
  return (['Phúc', 'Ánh'] as const).map((name) => ({
    name,
    userId: identity.name === name
      ? identity.userId
      : identity.partnerName === name
        ? identity.partnerId
        : null,
  }));
}

interface DailyAnswerCardProps {
  identity: CoupleIdentity;
  name: CoupleName;
  memberId: string | null;
  answer?: DailyAnswer;
  questionDate: string;
  isToday: boolean;
  loading: boolean;
  loadError: boolean;
  onSave: (questionDate: string, value: string, answerId?: string) => Promise<DailyAnswer>;
}

function DailyAnswerCard({
  identity,
  name,
  memberId,
  answer,
  questionDate,
  isToday,
  loading,
  loadError,
  onSave,
}: DailyAnswerCardProps) {
  const canEdit = memberId !== null && memberId === identity.userId;
  const [draft, setDraft] = useState(answer?.answer ?? '');
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState(isToday && canEdit);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!dirty) setDraft(answer?.answer ?? '');
  }, [answer?.id, answer?.answer, dirty]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;

    setSaving(true);
    setSaveError('');
    try {
      const saved = await onSave(questionDate, value, answer?.id);
      setDraft(saved.answer);
      setDirty(false);
      if (!isToday) setEditing(false);
    } catch (error) {
      console.error('Không lưu được câu trả lời hằng ngày.', error);
      setSaveError('Chưa lưu được. Câu trả lời vẫn còn ở đây, thử lại nha.');
    } finally {
      setSaving(false);
    }
  };

  const status = loading
    ? 'Đang tải câu trả lời…'
    : loadError
      ? 'Chưa tải được dữ liệu.'
      : saving
        ? 'Đang lưu…'
        : dirty
          ? 'Đang viết'
          : answer
            ? `${name} trả lời rùi.`
            : isToday
              ? `${name} chưa trả lời hôm nay.`
              : 'Chưa trả lời hôm đó.';

  return (
    <article className={`today-answer-card${canEdit ? ' today-answer-card--mine' : ''}`} aria-label={`Câu trả lời của ${name}`}>
      <header className="today-answer-card__header">
        <div>
          <p className="today-answer-card__name">{name}</p>
          <p className="today-answer-card__status" role="status" aria-live="polite">{status}</p>
        </div>
        {answer && (
          <time className="today-answer-card__time" dateTime={answer.updatedAt}>
            Cập nhật lúc {formatUpdatedTime(answer.updatedAt)}
          </time>
        )}
      </header>

      {canEdit && (isToday || (answer && editing)) ? (
        <form className="today-answer-card__form" onSubmit={(event) => void handleSave(event)}>
          <label htmlFor={`daily-answer-${questionDate}`}>Câu trả lời của {name}</label>
          <textarea
            id={`daily-answer-${questionDate}`}
            rows={4}
            maxLength={ANSWER_LIMIT}
            value={draft}
            disabled={loading || saving}
            onChange={(event) => {
              setDraft(event.target.value);
              setDirty(event.target.value.trim() !== (answer?.answer ?? ''));
              setSaveError('');
            }}
            placeholder="Bạn muốn kể gì hôm nay?"
          />
          <div className="today-answer-card__actions">
            <button
              type="submit"
              className="today-save"
              disabled={loading || saving || !draft.trim() || Boolean(answer && !dirty)}
            >
              <Send size={16} aria-hidden />
              {saving ? 'Đang lưu…' : saveError ? 'Thử lưu lại' : answer ? 'Lưu thay đổi' : 'Lưu câu trả lời'}
            </button>
            <span className="today-status" role="status" aria-live="polite">
              {saveError || (answer && !dirty ? 'Câu trả lời đã được lưu trên Supabase.' : 'Chưa lưu câu trả lời này.')}
            </span>
          </div>
        </form>
      ) : (
        <div className="today-answer-card__body">
          {answer ? (
            <p className="today-answer-card__text">{answer.answer}</p>
          ) : (
            <p className="today-answer-card__empty">
              {loadError
                ? 'Tải lại dữ liệu để kiểm tra câu trả lời.'
                : memberId
                  ? isToday
                    ? `${name} chưa trả lời hôm nay. Chờ người kia chia sẻ một chút nha.`
                    : 'Chưa có câu trả lời cho ngày này.'
                  : 'Tài khoản thành viên còn lại chưa được liên kết.'}
            </p>
          )}
          {canEdit && answer && !isToday && (
            <button type="button" className="today-edit" onClick={() => setEditing(true)}>
              Chỉnh sửa câu trả lời
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export function GuestTodayTogether({ onRequestSignIn }: { onRequestSignIn: (returnTo?: string) => void }) {
  const todayKey = useTodayKey();
  return (
    <section className="today-section section-anchor" id="today" aria-labelledby="today-title">
      <div className="today-wrap">
        <div className="section-lead">
          <span className="section-kicker">Câu hỏi hôm nay</span>
          <h2 id="today-title">Hôm nay của tụi mình</h2>
        </div>
        <div className="today-guest-lock">
          <BookOpen size={25} aria-hidden />
          <div>
            <p className="today-card__date">{formatDateOnly(todayKey)}</p>
            <h3>Mỗi ngày có một câu hỏi chung cho hai đứa.</h3>
            <p>Câu trả lời và những ngày đã qua chỉ dành riêng cho Phúc và Ánh.</p>
          </div>
          <button type="button" className="photo-button photo-button--primary" onClick={() => onRequestSignIn('today')}>
            <LockKeyhole size={16} aria-hidden /> Đăng nhập để mở nhật ký
          </button>
        </div>
      </div>
    </section>
  );
}

export function TodayTogether({ identity }: { identity: CoupleIdentity }) {
  const repository = useMemo(() => new SupabaseDailyJournalRepository(), []);
  const todayKey = useTodayKey();
  const [answers, setAnswers] = useState<DailyAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [realtimeIssue, setRealtimeIssue] = useState('');
  const [showAllHistory, setShowAllHistory] = useState(false);
  const requestId = useRef(0);

  const loadAnswers = useCallback(async (showLoading = true) => {
    const currentRequest = ++requestId.current;
    if (showLoading) setLoading(true);
    setLoadError('');
    try {
      const result = await repository.listAnswers();
      if (currentRequest === requestId.current) setAnswers(result);
    } catch (error) {
      console.error('Không tải được câu trả lời hằng ngày.', error);
      if (currentRequest === requestId.current) {
        setLoadError('Không tải được câu trả lời. Kiểm tra kết nối rồi thử lại nha.');
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    void loadAnswers();
    let disposed = false;

    const channel = supabase
      .channel(`daily-answers-${identity.userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'daily_answers' }, () => {
        void loadAnswers(false);
      })
      .subscribe((status) => {
        if (disposed) return;
        if (status === 'SUBSCRIBED') {
          setRealtimeIssue('');
          void loadAnswers(false);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtimeIssue('Cập nhật trực tiếp đang tạm ngắt. Dữ liệu sẽ được tải lại khi bạn quay lại tab.');
        }
      });

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void loadAnswers(false);
    };
    window.addEventListener('focus', refreshWhenVisible);
    document.addEventListener('visibilitychange', refreshWhenVisible);

    return () => {
      disposed = true;
      window.removeEventListener('focus', refreshWhenVisible);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      void supabase.removeChannel(channel);
    };
  }, [identity.userId, loadAnswers]);

  const saveAnswer = useCallback(async (questionDate: string, answer: string, answerId?: string) => {
    const saved = await repository.saveAnswer(questionDate, answer, answerId);
    requestId.current += 1;
    setAnswers((current) => [
      ...current.filter((item) => item.id !== saved.id),
      saved,
    ].sort((left, right) => right.questionDate.localeCompare(left.questionDate)));
    setLoadError('');
    return saved;
  }, [repository]);

  const answersForDate = useMemo(() => {
    const grouped = new Map<string, DailyAnswer[]>();
    for (const answer of answers) {
      const group = grouped.get(answer.questionDate) ?? [];
      group.push(answer);
      grouped.set(answer.questionDate, group);
    }
    return grouped;
  }, [answers]);

  const members = useMemo(() => getMembers(identity), [identity]);
  const todayAnswers = answersForDate.get(todayKey) ?? [];
  const historyDates = [...answersForDate.keys()]
    .filter((date) => date < todayKey)
    .sort((left, right) => right.localeCompare(left));
  const visibleHistory = showAllHistory ? historyDates : historyDates.slice(0, HISTORY_PREVIEW_COUNT);

  const answerCard = (name: CoupleName, memberId: string | null, questionDate: string, isToday: boolean, dateAnswers: DailyAnswer[]) => (
    <DailyAnswerCard
      key={`${questionDate}-${name}`}
      identity={identity}
      name={name}
      memberId={memberId}
      answer={dateAnswers.find((entry) => entry.userId === memberId)}
      questionDate={questionDate}
      isToday={isToday}
      loading={loading}
      loadError={Boolean(loadError)}
      onSave={saveAnswer}
    />
  );

  return (
    <section className="today-section section-anchor" id="today" aria-labelledby="today-title">
      <div className="today-wrap">
        <div className="section-lead">
          <span className="section-kicker">Câu hỏi hôm nay</span>
          <h2 id="today-title">Hôm nay của tụi mình</h2>
          <p>Một câu hỏi chung mỗi ngày, mỗi người một câu trả lời.</p>
        </div>

        <div className="today-grid">
          <article className="today-card today-card--question" aria-busy={loading}>
            <BotanicalAccent kind="flower" className="today-card__flower" />
            <div className="today-question-card__meta">
              <time className="today-card__date" dateTime={todayKey}>{formatDateOnly(todayKey)}</time>
              <span className="today-question-card__tag">Câu hỏi chung</span>
            </div>
            <h3>{dailyQuestionForDate(todayKey)}</h3>
            <p className="today-question-card__hint">Hai đứa cùng trả lời câu này nha.</p>
          </article>

          <div className="today-answers" aria-label="Câu trả lời hôm nay">
            {members.map(({ name, userId }) => answerCard(name, userId, todayKey, true, todayAnswers))}
          </div>

          {(loadError || realtimeIssue) && (
            <div className="today-sync-message" role="status" aria-live="polite">
              <p>{loadError || realtimeIssue}</p>
              <button type="button" onClick={() => void loadAnswers()} disabled={loading}>
                <RefreshCw size={15} aria-hidden /> Tải lại dữ liệu
              </button>
            </div>
          )}

          <section className="today-history" aria-labelledby="today-history-title">
            <div className="today-history__header">
              <div>
                <span className="section-kicker">Nhật ký hỏi đáp</span>
                <h3 id="today-history-title">Những ngày trước</h3>
              </div>
              {historyDates.length > HISTORY_PREVIEW_COUNT && (
                <button
                  type="button"
                  className="today-edit"
                  aria-expanded={showAllHistory}
                  onClick={() => setShowAllHistory((current) => !current)}
                >
                  {showAllHistory ? 'Thu gọn' : `Xem thêm ${historyDates.length - HISTORY_PREVIEW_COUNT} ngày`}
                </button>
              )}
            </div>

            {loading && historyDates.length === 0 ? (
              <p className="today-history__empty">Đang tải những ngày đã lưu…</p>
            ) : loadError && historyDates.length === 0 ? (
              <p className="today-history__empty">Chưa tải được lịch sử. Dùng nút tải lại để thử lại nha.</p>
            ) : historyDates.length === 0 ? (
              <p className="today-history__empty">Chưa có câu trả lời của những ngày trước.</p>
            ) : (
              <div className="today-history__list">
                {visibleHistory.map((date) => {
                  const dateAnswers = answersForDate.get(date) ?? [];
                  const answeredCount = members.filter(({ userId }) => userId && dateAnswers.some((entry) => entry.userId === userId)).length;
                  return (
                    <details className="today-history-item" key={date}>
                      <summary>
                        <time dateTime={date}>{formatDateOnly(date)}</time>
                        <span className="today-history-item__question">{dailyQuestionForDate(date)}</span>
                        <span className="today-history-item__count">{answeredCount}/2 đã trả lời</span>
                      </summary>
                      <div className="today-answers today-answers--history">
                        {members.map(({ name, userId }) => answerCard(name, userId, date, false, dateAnswers))}
                      </div>
                    </details>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
