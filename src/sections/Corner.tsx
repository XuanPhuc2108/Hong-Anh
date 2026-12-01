import { Letter } from '@/sections/Letter';
import { PersonalNotes } from '@/sections/PersonalNotes';
import { Wishlist } from '@/sections/Wishlist';
import type { NoteRecord, StoryRecord } from '@/lib/journalData';
import type { CoupleIdentity } from '@/lib/photoLetterRepository';

export function Corner({
  identity,
  notes,
  stories,
}: {
  identity: CoupleIdentity;
  notes: NoteRecord[];
  stories: StoryRecord[];
}) {
  return (
    <section id="corner" aria-labelledby="corner-title" className="corner-section section-anchor">
      <div className="corner-wrap">
        <div className="section-lead">
          <span className="section-kicker">Góc riêng</span>
          <h2 id="corner-title">Góc riêng của tụi mình</h2>
          <p>Ghi chú và danh sách việc muốn làm lưu trên thiết bị này; thư gửi đi nằm trong hộp thư chung.</p>
        </div>
        <div className="corner-grid">
          <Wishlist userId={identity.userId} />
          <PersonalNotes notes={notes} stories={stories} userId={identity.userId} />
        </div>
        <Letter identity={identity} />
      </div>
    </section>
  );
}
