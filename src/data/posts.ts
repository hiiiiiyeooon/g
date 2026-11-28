import type { BoardPost } from '@/types';

export const SAMPLE_POSTS: BoardPost[] = [
  {
    id: 'sample-1',
    category: '독해/공부 고민',
    title: '비문학을 읽으면 내용이 하나도 안 들어와요',
    content:
      '국어 비문학 지문을 읽으면 글을 다 읽었는데도 무슨 말을 하는지 하나도 기억이 안 나요. 한 문장을 몇 번씩 다시 읽게 되고, 시험 시간도 항상 부족합니다. 비문학 잘하는 분들은 어떻게 읽는 건가요?',
    authorName: '지는 새',
    authorGrade: '중학생 2학년',
    petId: 'duck',
    likes: 14,
    likedByMe: false,
    isSample: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 30,
    replies: [
      {
        id: 'sample-1-r1',
        authorName: '민트라떼',
        authorGrade: '고등학생 1학년',
        petId: 'frog',
        content:
          '저도 예전에 그랬는데, 문단마다 한 줄 요약을 옆에 적으면서 읽으니까 훨씬 나아졌어요! 처음엔 느려도 괜찮아요, 연습하면 속도도 붙습니다.',
        createdAt: Date.now() - 1000 * 60 * 60 * 28,
      },
      {
        id: 'sample-1-r2',
        authorName: '토끼선배',
        authorGrade: '고등학생 3학년',
        petId: 'rabbit',
        content:
          '연결어(그런데, 따라서, 즉)에 표시하면서 읽어 보세요. 글의 흐름이 보여서 전체 내용이 기억에 훨씬 잘 남아요.',
        createdAt: Date.now() - 1000 * 60 * 60 * 27,
      },
    ],
  },
  {
    id: 'sample-2',
    category: '사회·과학 탐구',
    title: '뉴스 볼 때 사실인지 의견인지 어떻게 구분하나요?',
    content:
      '수행평가로 뉴스 기사 분석을 하는데, 기사에서 사실과 기자의 의견을 구분하라고 하네요. 문장마다 어떻게 판단해야 할지 모르겠어서 여러분의 방법이 궁금합니다.',
    authorName: '호기심 곰',
    authorGrade: '중학생 1학년',
    petId: 'shiba',
    likes: 9,
    likedByMe: false,
    isSample: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 50,
    replies: [
      {
        id: 'sample-2-r1',
        authorName: '해바라기',
        authorGrade: '대학생 / 일반인',
        petId: 'sunflower',
        content:
          '숫자나 날짜처럼 자료로 확인할 수 있으면 사실, "~라고 생각한다", "너무 ~하다" 같은 표현이면 의견이에요. 저는 형광펜 두 가지 색으로 표시해서 분리했어요.',
        createdAt: Date.now() - 1000 * 60 * 60 * 47,
      },
    ],
  },
  {
    id: 'sample-3',
    category: '진로/응원',
    title: '오늘 비문학 3지문 완료! 작은 성공 공유합니다',
    content:
      '매일 비문학 3지문 풀기 목표를 세우고 이번 주내내 다 채웠어요. 아직 점수가 오르진 않았지만 하루가 훨씬 규칙적으로 흘러서 뿌듯합니다. 다들 오늘의 작은 목표도 화이팅!',
    authorName: '꾸준한 발자국',
    authorGrade: '고등학생 2학년',
    petId: 'golden',
    likes: 21,
    likedByMe: false,
    isSample: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 10,
    replies: [
      {
        id: 'sample-3-r1',
        authorName: '병아리콩',
        authorGrade: '중학생 3학년',
        petId: 'chick',
        content: '와 대단해요! 저도 일주일 도전해 볼게요. 응원합니다!',
        createdAt: Date.now() - 1000 * 60 * 60 * 8,
      },
      {
        id: 'sample-3-r2',
        authorName: '치즈냥이',
        authorGrade: '중학생 2학년',
        petId: 'cheese-cat',
        content: '점수는 반드시 따라옵니다. 꾸준함이 최고예요!',
        createdAt: Date.now() - 1000 * 60 * 60 * 6,
      },
    ],
  },
  {
    id: 'sample-4',
    category: '독해/공부 고민',
    title: '시사 지문은 너무 어려워요. 용어가 문제일까요?',
    content:
      '경제나 사회 시사 지문이 특히 어렵습니다. 글 자체보다 용어(인플레이션, 기회비용 같은)를 몰라서 못 읽는 것 같아요. 시사 상식은 어떻게 공부하는 게 좋을까요?',
    authorName: '새싹 관리사',
    authorGrade: '중학생 3학년',
    petId: 'tulip',
    likes: 11,
    likedByMe: false,
    isSample: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 70,
    replies: [
      {
        id: 'sample-4-r1',
        authorName: '러블리블루',
        authorGrade: '고등학생 1학년',
        petId: 'russian-blue',
        content:
          '용어를 모르면 읽기가 정말 막히죠. 저는 지문을 풀고 나서 어휘 정리를 무조건 하고 복습하니까 비슷한 지문에서 실제로 점수가 올랐어요.',
        createdAt: Date.now() - 1000 * 60 * 60 * 66,
      },
    ],
  },
];
