// 언어 사전과 번역 함수. React에 의존하지 않는 순수 모듈이다.
// index.html의 인라인 스크립트가 아래 LANGS / DEFAULT_LANG / detectLang 판정을 손으로 복사해 두었다.
// 둘 중 하나를 고치면 index.html도 반드시 함께 고칠 것.
export const LANGS = ['en', 'ko'];
export const DEFAULT_LANG = 'en';

// toLocaleDateString에 넘길 로케일. undefined를 넘기면 실행 환경 로케일을 타므로 항상 명시한다.
export const DATE_LOCALE = { en: 'en-US', ko: 'ko-KR' };

export const normalizeLang = v => (LANGS.includes(v) ? v : null);

export const detectLang = (nav = globalThis.navigator?.language) =>
  String(nav || '').toLowerCase().startsWith('ko') ? 'ko' : 'en';

// 키는 평탄한 점(.) 문자열이다. 중첩 객체를 쓰지 않는다.
// 보간은 이름 기반 {name}이다. 어순이 바뀌는 언어에서 위치 기반은 쓸 수 없다.
export const MESSAGES = {
  en: {
    'app.title': 'TODO list',
    'app.documentTitle': 'TODO list',
    'app.boardTitle': 'Your tasks',

    'lang.switch.aria': 'Language: English. Switch to Korean.',
    'live.lang': 'Language set to English',
    'live.saved': 'Saved "{title}"',
    'live.added': 'Added "{title}"',
    'live.restored': 'Restored',

    'category.Work': 'Work',
    'category.Personal': 'Personal',
    'category.Study': 'Study',
    'category.Home': 'Home',

    'priority.high.badge': 'HIGH',
    'priority.middle.badge': 'MIDDLE',
    'priority.low.badge': 'LOW',
    'priority.high.text': 'High',
    'priority.middle.text': 'Middle',
    'priority.low.text': 'Low',

    'filter.all': 'ALL',
    'filter.active': 'ACTIVE',
    'filter.done': 'DONE',
    'filter.missed': 'MISSED',

    'empty.all': 'All clear. Enjoy your free time!',
    'empty.active': 'Nothing active right now. Add something above!',
    'empty.done': "Nothing checked off yet. You've got this!",
    'empty.missed': 'No missed deadlines. Nice timing!',

    'due.done': 'Done',
    'due.none': 'No deadline',
    'due.overdue': 'Overdue · {label}',
    'due.upcoming': '{label} · {remaining}',

    'date.dateTime': '{date}, {time}',
    'remaining.m': 'in {n}m',
    'remaining.h': 'in {n}h',
    'remaining.d': 'in {n}d',

    'seed.report.title': 'Submit quarterly report',
    'seed.report.detail': 'Final numbers from the finance sheet',
    'seed.bill.title': 'Pay electricity bill',
    'seed.bill.detail': 'Due date was yesterday',
    'seed.book.title': 'Read chapter 4 of Clean Code',
    'seed.mom.title': 'Call mom',
    'seed.run.title': 'Morning run 5km',
    'seed.grocery.title': 'Grocery shopping',
    'seed.grocery.detail': 'Milk, eggs, coffee beans',

    'step.title': 'Title',
    'step.details': 'Details',
    'step.deadline': 'Deadline',
    'step.meta': 'Category & Priority',

    'composer.error.title': 'Give it a title first.',
    'composer.primary.add': 'ADD!',
    'composer.primary.next': 'NEXT!',
    'composer.primary.save': 'SAVE!',
    'composer.primary.listUp': 'LIST UP!',

    'summary.title.empty': 'No title yet',
    'summary.details.empty': 'No details',
    'summary.deadline.empty': 'No deadline',

    'composer.aria': 'Add a task',
    'composer.tagline': 'Write down your daily routine and put your plans into action!',
    'composer.mode.editing': 'EDITING',
    'composer.mode.new': 'NEW TASK',
    'composer.draftTitle.empty': "What's next?",
    'composer.label.title': 'Task title',
    'composer.placeholder.titleNext': 'Title.. (Enter for next step)',
    'composer.placeholder.titleAdd': 'Title.. (Enter to add)',
    'composer.label.detail': 'Details',
    'composer.placeholder.detail': 'Details..',
    'composer.label.date': 'Date',
    'composer.label.time': 'Time',
    'composer.label.category': 'Category',
    'composer.label.priority': 'Task Priority',
    'composer.back': '← Back',
    'composer.cancelEdit': 'Cancel edit',

    'filterBar.aria': 'Filter tasks',

    'priorityBadge.sr': 'Priority: ',

    'progress.text': '{done} of {total} done',
    'progress.aria': 'Completed tasks',

    'sampleNote.label': 'Sample tasks · ',
    'sampleNote.clear': 'Clear all',

    'stepNav.aria': 'Task steps',
    'stepNav.progress': 'Step {index} of {total} · {label}',

    'stepPicker.legend': 'Add more steps',
    'stepPicker.hint.picked': '{count} steps picked — press NEXT!',
    'stepPicker.hint.none': 'Nothing picked — ADD! saves right away.',

    'taskCard.toggle.done': 'Mark "{title}" as done',
    'taskCard.toggle.notDone': 'Mark "{title}" as not done',
    'taskCard.menu': 'Actions for "{title}"',
    'taskCard.edit': 'Edit',
    'taskCard.delete': 'Delete',
    'taskCard.action.aria': '{label} "{title}"',

    'themeSwitch.aria': 'Dark mode',

    'toast.undo': 'UNDO',

    'undo.deleted': 'Deleted "{title}"',
    'undo.cleared': 'Cleared {count} sample tasks',
  },
  ko: {
    'app.title': '할 일 목록',
    'app.documentTitle': '할 일 목록',
    'app.boardTitle': '내 할 일',

    'lang.switch.aria': '언어: 한국어. 영어로 전환합니다.',
    'live.lang': '언어를 한국어로 바꿨어요',
    'live.saved': '"{title}" 저장했어요',
    'live.added': '"{title}" 추가했어요',
    'live.restored': '되돌렸어요',

    'category.Work': '일',
    'category.Personal': '개인',
    'category.Study': '공부',
    'category.Home': '집안일',

    'priority.high.badge': '높음',
    'priority.middle.badge': '보통',
    'priority.low.badge': '낮음',
    'priority.high.text': '높음',
    'priority.middle.text': '보통',
    'priority.low.text': '낮음',

    'filter.all': '전체',
    'filter.active': '진행 중',
    'filter.done': '완료',
    'filter.missed': '놓침',

    'empty.all': '전부 비었어요. 여유를 즐기세요!',
    'empty.active': '진행 중인 일이 없어요. 위에서 추가해 보세요!',
    'empty.done': '아직 끝낸 일이 없어요. 할 수 있어요!',
    'empty.missed': '놓친 마감이 없어요. 타이밍 좋아요!',

    'due.done': '완료',
    'due.none': '마감 없음',
    'due.overdue': '기한 지남 · {label}',
    'due.upcoming': '{label} · {remaining}',

    'date.dateTime': '{date} {time}',
    'remaining.m': '{n}분 후',
    'remaining.h': '{n}시간 후',
    'remaining.d': '{n}일 후',

    'seed.report.title': '분기 보고서 제출',
    'seed.report.detail': '재무 시트의 최종 수치 반영',
    'seed.bill.title': '전기 요금 납부',
    'seed.bill.detail': '어제가 마감일이었음',
    'seed.book.title': 'Clean Code 4장 읽기',
    'seed.mom.title': '엄마에게 전화하기',
    'seed.run.title': '아침 5km 달리기',
    'seed.grocery.title': '장보기',
    'seed.grocery.detail': '우유, 달걀, 커피 원두',

    'step.title': '제목',
    'step.details': '설명',
    'step.deadline': '마감',
    'step.meta': '분류와 우선순위',

    'composer.error.title': '제목을 먼저 입력해 주세요.',
    'composer.primary.add': '추가!',
    'composer.primary.next': '다음!',
    'composer.primary.save': '저장!',
    'composer.primary.listUp': '정리 완료!',

    'summary.title.empty': '제목 없음',
    'summary.details.empty': '설명 없음',
    'summary.deadline.empty': '마감 없음',

    'composer.aria': '할 일 추가',
    'composer.tagline': '하루 일과를 적고 계획을 실행에 옮겨 보세요!',
    'composer.mode.editing': '수정 중',
    'composer.mode.new': '새 할 일',
    'composer.draftTitle.empty': '다음은 뭘 할까요?',
    'composer.label.title': '할 일 제목',
    'composer.placeholder.titleNext': '제목.. (Enter로 다음 단계)',
    'composer.placeholder.titleAdd': '제목.. (Enter로 추가)',
    'composer.label.detail': '설명',
    'composer.placeholder.detail': '설명..',
    'composer.label.date': '날짜',
    'composer.label.time': '시각',
    'composer.label.category': '분류',
    'composer.label.priority': '우선순위',
    'composer.back': '← 뒤로',
    'composer.cancelEdit': '수정 취소',

    'filterBar.aria': '할 일 거르기',

    'priorityBadge.sr': '우선순위: ',

    'progress.text': '{total}개 중 {done}개 완료',
    'progress.aria': '완료한 할 일',

    'sampleNote.label': '샘플 할 일 · ',
    'sampleNote.clear': '전부 지우기',

    'stepNav.aria': '할 일 단계',
    'stepNav.progress': '{total}단계 중 {index}단계 · {label}',

    'stepPicker.legend': '단계 더 넣기',
    'stepPicker.hint.picked': '{count}단계 선택됨 — 다음!을 누르세요',
    'stepPicker.hint.none': '선택 없음 — 추가!를 누르면 바로 저장돼요.',

    'taskCard.toggle.done': '"{title}" 완료로 표시',
    'taskCard.toggle.notDone': '"{title}" 미완료로 표시',
    'taskCard.menu': '"{title}" 작업 메뉴',
    'taskCard.edit': '수정',
    'taskCard.delete': '삭제',
    'taskCard.action.aria': '"{title}" {label}',

    'themeSwitch.aria': '다크 모드',

    'toast.undo': '되돌리기',

    'undo.deleted': '"{title}" 삭제했어요',
    'undo.cleared': '샘플 할 일 {count}개를 지웠어요',
  },
};

const interpolate = (text, params) =>
  params ? text.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m)) : text;

// 언어별로 같은 함수 인스턴스를 돌려준다. 렌더마다 새 클로저가 생기면
// Context 값이 매번 바뀌어 메모이제이션이 전부 무너진다.
const cache = new Map();

export function translator(lang) {
  const key = normalizeLang(lang) ?? DEFAULT_LANG;
  const hit = cache.get(key);
  if (hit) return hit;
  const dict = MESSAGES[key];
  const fallback = MESSAGES[DEFAULT_LANG];
  // 번역이 비어 있으면 영어로, 영어에도 없으면 키를 그대로 보여 준다(빈 화면보다 낫다).
  // Object.hasOwn으로 검사해야 'toString' 같은 프로토타입 키가 함수로 새어 나오지 않는다.
  const pick = k => (Object.hasOwn(dict, k) ? dict[k] : Object.hasOwn(fallback, k) ? fallback[k] : k);
  const t = (k, params) => interpolate(pick(k), params);
  cache.set(key, t);
  return t;
}
