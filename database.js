/**
 * Mood Curator - Content Database & Sentiment Keywords
 */

// 감정 정보 정의 (이모지, 한글 라벨, 영문 키, 테마 색상)
var EMOTIONS = {
  happy: {
    emoji: '😃',
    label: '행복함',
    colorStart: '#ffb347',
    colorEnd: '#ffcc00',
    description: '오늘 당신의 마음은 따뜻한 햇살 같군요. 이 기쁨을 나눌 수 있는 한국 현대시와 에너지를 채워줄 청량한 음악을 드립니다.',
    themeClass: 'theme-happy'
  },
  tired: {
    emoji: '🥲',
    label: '지침',
    colorStart: '#70b5ff', // 연한 파란색 테마 반영
    colorEnd: '#b5d5ff',
    description: '바쁜 하루 끝에 많이 지치셨군요. 조용히 휴식을 취하며 마음을 달랠 수 있는 한국 현대시와 따뜻한 위로의 음악을 준비했습니다.',
    themeClass: 'theme-tired'
  },
  sad: {
    emoji: '😭',
    label: '우울함',
    colorStart: '#1e3c72',
    colorEnd: '#2a5298',
    description: '마음에 비가 내리는 날이네요. 당신의 슬픔을 온전히 이해해 줄 한국 현대시와 감미롭게 안아줄 음악을 보냅니다.',
    themeClass: 'theme-sad'
  },
  fluttery: {
    emoji: '🥰',
    label: '설렘',
    colorStart: '#ff758c',
    colorEnd: '#ff7eb3',
    description: '두근거리는 마음이 느껴집니다. 새로운 기대와 사랑의 감정을 한껏 돋워줄 낭만적인 한국 현대시와 설레는 멜로디를 만나보세요.',
    themeClass: 'theme-fluttery'
  },
  angry: {
    emoji: '😡',
    label: '화남/스트레스',
    colorStart: '#f857a6',
    colorEnd: '#ff5858',
    description: '마음이 격하게 흔들리거나 답답하신가요. 가쁜 숨을 고르고 스트레스를 확 날려줄 파워풀하고 강렬한 음악과 시를 준비했습니다.',
    themeClass: 'theme-angry'
  },
  calm: {
    emoji: '😌',
    label: '평온함',
    colorStart: '#11998e',
    colorEnd: '#38ef7d',
    description: '호수처럼 맑고 고요한 상태이시네요. 깊은 내면의 평화를 이어가게 해줄 차분한 한국 현대시와 고즈넉한 발라드를 드립니다.',
    themeClass: 'theme-calm'
  }
};

// 감정 키워드 사전 (일기 분석용)
var KEYWORD_DICTIONARY = {
  happy: ['행복', '기쁨', '좋다', '신나', '성공', '웃음', '즐거', '최고', '감사', '사랑', '재미', '해내', '뿌듯', '럭키', '행운', '다행', '웃겼', '만족'],
  tired: ['피곤', '지쳐', '힘들', '쉬고 싶', '휴식', '번아웃', '퇴근', '지침', '고단', '눕고', '수면', '잠들', '바빴', '쉬자', '정신없', '충전', '쉴래'],
  sad: ['우울', '슬프', '눈물', '외롭', '아프', '상처', '서러', '그리워', '속상', '실망', '눈물', '포기', '막막', '한숨', '괴롭', '울고', '서글픈', '지운', '답답'],
  fluttery: ['설렘', '두근', '데이트', '첫사랑', '고백', '좋아해', '벚꽃', '기대', '만남', '새로운', '좋아하는', '그 사람', '연애', '썸', '고백', '이상형'],
  angry: ['화나', '짜증', '분노', '스트레스', '미워', '열받', '싸움', '억울', '폭발', '빡쳐', '짜증나', '싫어', '부당', '어이없', '열받아', '욱', '부들'],
  calm: ['평온', '차분', '조용', '잔잔', '안정', '산책', '명상', '평화', '느긋', '편안', '아늑', '독서', '여유', '쉼', '힐링', '고적', '깊은', '포근']
};

// 추천 글귀 데이터베이스 (한국 현대시 위주)
var QUOTES = {
  happy: [
    {
      author: '윤동주',
      source: '새로운 길',
      text: '내를 건너서 숲으로\n고개를 넘어서 마을로\n\n어제도 가고 오늘도 갈\n나의 길 새로운 길'
    },
    {
      author: '나태주',
      source: '풀꽃 1',
      text: '자세히 보아야 예쁘다.\n오래 보아야 사랑스럽다.\n너도 그렇다.'
    },
    {
      author: '정호승',
      source: '봄길',
      text: '길이 끝나는 곳에서도\n길이 되는 사람이 있다\n\n스스로 봄길이 되어\n끝없이 걸어가는 사람이 있다'
    },
    {
      author: '김소월',
      source: '예전엔 미처 몰랐어요',
      text: '봄날 피는 꽃도 예쁘고\n가을 익는 열매도 고와서\n오늘 하루 내 마음은 환하게 웃습니다.'
    }
  ],
  tired: [
    {
      author: '정호승',
      source: '수선화에게',
      text: '울지 마라\n외로우니까 사람이다\n\n살아간다는 것은 외로움을 견디는 일이다\n공연히 오지 않는 전화를 기다리지 마라'
    },
    {
      author: '천상병',
      source: '귀천 (歸天)',
      text: '나 하늘로 돌아가리라\n아름다운 이 세상 소풍 끝내는 날,\n가서, 아름다웠더라고 말하리라……'
    },
    {
      author: '박노해',
      source: '굽이 돌아가는 길',
      text: '올곧게 뻗은 길만이 길이 아니다\n굽이 돌아가는 길이 진짜 길이다\n\n늦어지는 만큼 더 많이 둘러보고\n쉬어갈 수 있어 다행이다'
    },
    {
      author: '이성복',
      source: '뒹구는 돌은 언제 잠 깨는가',
      text: '남은 피로가 조금씩 가라앉는 밤\n조용히 나를 눕히고 숨을 고른다.\n오늘 하루도 참 고단하고 따뜻했다.'
    }
  ],
  sad: [
    {
      author: '기형도',
      source: '빈집',
      text: '사랑을 잃고 나는 쓰네\n\n잘 있거라, 짧았던 밤들아\n창밖을 기웃거리던 겨울 안개들아\n내 발밑에 주저앉았던 흰 백합화들아'
    },
    {
      author: '윤동주',
      source: '서시 (序詩)',
      text: '죽는 날까지 하늘을 우러러\n한 점 부끄럼이 없기를,\n잎새에 이는 바람에도\n나는 괴로워했다.'
    },
    {
      author: '백석',
      source: '흰 바람벽이 있어',
      text: '오늘 저녁 이 좁다란 방의 흰 바람벽에\n어쩐지 쓸쓸한 것들이 오고 간다\n\n나는 이 세상에서 가장 가난하고 외롭고 높고 쓸쓸하게 살아가도록 태어났다'
    },
    {
      author: '김소월',
      source: '진달래꽃',
      text: '나 보기가 역겨워\n가실 때에는\n말없이 고이 보내 드리우리다'
    }
  ],
  fluttery: [
    {
      author: '황동규',
      source: '즐거운 편지',
      text: '내 그대를 생각함은 항상 그대가 앉아 있는 배경에서 해가 지고 바람이 부는 일처럼 사소한 일일 것이나\n언젠가 그대가 한없이 괴로움 속을 헤매일 때에 오랫동안 전해 오던 그 사소함으로 그대를 불러보리라.'
    },
    {
      author: '정지용',
      source: '호수',
      text: '얼굴 하나 야\n손바닥 둘로\n가리지만\n\n보고 싶은 마음\n호수만 하니\n눈 감을 밖에'
    },
    {
      author: '김소월',
      source: '개여울',
      text: '당신은 무슨 일로\n그리합니까\n\n홀로 가만히 앉아서\n우는 개여울의 잔잔한 노래'
    },
    {
      author: '서정주',
      source: '국화 옆에서',
      text: '한 송이의 국화꽃을 피우기 위해\n봄부터 소쩍새는\n그렇게 울었나 보다'
    }
  ],
  angry: [
    {
      author: '이육사',
      source: '광야 (曠野)',
      text: '까마득한 날에\n하늘이 처음 열리고\n어디 닭 우는 소리 들렸으랴\n\n모든 산맥들이\n바다를 연모해 휘달릴 때도\n차마 이곳을 범하던 못하였으리라'
    },
    {
      author: '윤동주',
      source: '자화상',
      text: '산모퉁이를 돌아 논외딴 우물을 홀로 찾아가선\n가만히 들여다봅니다.\n\n우물 속에는 달이 밝고 구름이 흐르고 하늘이 펼치고 파란 바람이 불고 가을이 있습니다.'
    },
    {
      author: '한용운',
      source: '복종',
      text: '남들은 자유를 사랑한다지마는\n나는 복종을 좋아하여요\n\n자유를 모르는 것은 아니지만\n당신에게는 복종만 하고 싶어요'
    },
    {
      author: '백석',
      source: '나와 나타샤와 흰 당나귀',
      text: '가난한 내가\n아름다운 나타샤를 사랑해서\n오늘 밤은 푹푹 눈이 나린다\n\n나타샤를 사랑은 하고\n눈은 푹푹 날리고\n나는 혼자 쓸쓸히 앉아 소주를 마신다'
    }
  ],
  calm: [
    {
      author: '조지훈',
      source: '승무 (僧舞)',
      text: '얇은 사(紗) 하이얀 고깔은\n고이 접어서 나비였라\n\n파르라니 깎은 머리\n볼에 흐르는 빛이\n정작 고와서 서러워라'
    },
    {
      author: '김현승',
      source: '가을의 기도',
      text: '가을에는 기도하게 하소서……\n낙엽들이 지는 때를 기다려 내게 주신\n겸허한 모국어로 나를 채우소서.'
    },
    {
      author: '김광섭',
      source: '저녁에',
      text: '저렇게 많은 중에서\n별 하나가 나를 내려다본다\n이렇게 많은 사람 중에서\n그 별 하나를 쳐다본다'
    },
    {
      author: '박목월',
      source: '나그네',
      text: '강나루 건너서\n밀밭 길을\n\n구름에 달 가듯이\n가는 나그네'
    }
  ]
};

// 추천 음악 데이터베이스 (유저가 직접 지정한 최신 유튜브 리스트 반영, 커버 이미지 필드 제거)
var MUSIC = {
  happy: [
    {
      title: 'Sugar',
      artist: '정우 (JUNGWOO)',
      youtubeUrl: 'https://www.youtube.com/watch?v=bY6_nKTJplA'
    },
    {
      title: 'I\'m a dancing cactus',
      artist: '태용 (TAEYONG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=8flvkYKbIYU'
    },
    {
      title: 'Hello Future',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=QPUjV7epJqE'
    },
    {
      title: 'Beatbox',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=bagFQCTHXy8'
    },
    {
      title: 'Broken Melodies',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=2R_S5TgDWMY'
    },
    {
      title: 'Moonlight',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=A53rrCecxtM'
    },
    {
      title: 'Touch',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=6sHIq41sI-w'
    },
    {
      title: 'Paradise',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=Pz7aU8yllHU'
    },
    {
      title: '무중력 (Gravity)',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=_1FwLkCnQ3Y'
    },
    {
      title: 'First Love',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=gNLqZH2YtYI'
    },
    {
      title: 'Both Sides',
      artist: '제노 & 재민 (JENO & JAEMIN)',
      youtubeUrl: 'https://www.youtube.com/watch?v=QWFIz75ad6I'
    }
  ],
  tired: [
    {
      title: '반딧불 (Little Light)',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=UZjGcAjd8Ok'
    },
    {
      title: '나의 바다에게',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=Lqy5kG1UOMo'
    },
    {
      title: '쏟아져오는 바람처럼 눈부시게 너란 빛이 비추더라',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=dhvse97AajI'
    },
    {
      title: 'Child',
      artist: '마크 (MARK)',
      youtubeUrl: 'https://www.youtube.com/watch?v=VbIf3z2SqHg'
    },
    {
      title: 'Dear DREAM',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=xi9Tn1yPKw4'
    },
    {
      title: 'Rainbow',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=CSQ_okIZwYU'
    },
    {
      title: '별밤 (Dear DREAMer)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=1F21YQJ5C44'
    },
    {
      title: '숨 (Breath)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=6vY0RtXelSM'
    },
    {
      title: 'Unknown',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=UgVPGQMLP5s'
    },
    {
      title: '미니카 (Drive)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=JoWtTkaLSQQ'
    },
    {
      title: '북극성 (Never Goodbye)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=GhHsnZdWGDU'
    },
    {
      title: 'Dream Team',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=gDVBHUyh7pA'
    },
    {
      title: '오르골 (Life Is Still Going On)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=8khwZ4Dql_k'
    },
    {
      title: 'Knock On',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=_8eBC38y6oE'
    }
  ],
  sad: [
    {
      title: '반딧불 (Little Light)',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=UZjGcAjd8Ok'
    },
    {
      title: '나의 바다에게',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=Lqy5kG1UOMo'
    },
    {
      title: '쏟아져오는 바람처럼 눈부시게 너란 빛이 비추더라',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=dhvse97AajI'
    },
    {
      title: 'Child',
      artist: '마크 (MARK)',
      youtubeUrl: 'https://www.youtube.com/watch?v=VbIf3z2SqHg'
    },
    {
      title: 'Dear DREAM',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=xi9Tn1yPKw4'
    },
    {
      title: 'Rainbow',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=CSQ_okIZwYU'
    },
    {
      title: '별밤 (Dear DREAMer)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=1F21YQJ5C44'
    },
    {
      title: '숨 (Breath)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=6vY0RtXelSM'
    },
    {
      title: 'Unknown',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=UgVPGQMLP5s'
    },
    {
      title: '미니카 (Drive)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=JoWtTkaLSQQ'
    },
    {
      title: '북극성 (Never Goodbye)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=GhHsnZdWGDU'
    },
    {
      title: 'Dream Team',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=gDVBHUyh7pA'
    },
    {
      title: '오르골 (Life Is Still Going On)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=8khwZ4Dql_k'
    },
    {
      title: 'Knock On',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=_8eBC38y6oE'
    }
  ],
  fluttery: [
    {
      title: '자전거 (Like a Star)',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=zp2bjMWFeFE'
    },
    {
      title: 'Mermaid',
      artist: '태용 (TAEYONG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=bQjq4tMRV4g'
    },
    {
      title: 'Forever Only',
      artist: '재현 (JAEHYUN)',
      youtubeUrl: 'https://www.youtube.com/watch?v=WOuGFam9Lg8'
    },
    {
      title: 'Dandelion',
      artist: '재현 (JAEHYUN)',
      youtubeUrl: 'https://www.youtube.com/watch?v=hSLBDQpC0JY'
    },
    {
      title: '첫 사랑 (My First and Last)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=4pUc7SD0PmU'
    },
    {
      title: '발자국 (On the way)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=iCNpMiflAU4'
    },
    {
      title: '사랑한단 뜻이야 (7 Days)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=l1vl8dENUDw'
    },
    {
      title: 'Angel',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=q6HCSgXfVO0'
    },
    {
      title: '사랑한다는 말의 뜻을 알아가자 (Dear Dreamer)',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=9g0H5z6gY0s'
    }
  ],
  angry: [
    {
      title: '영웅 (Kick It)',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=2OvyA2__Eas'
    },
    {
      title: 'Cherry Bomb',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=WkuHLzMMTZM'
    },
    {
      title: '삐그덕 (Walk)',
      artist: 'NCT 127',
      youtubeUrl: 'https://www.youtube.com/watch?v=MA_B8RU9BsQ'
    },
    {
      title: 'Ridin\'',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=vofjeJvRT9c'
    },
    {
      title: 'SHALALA',
      artist: '태용 (TAEYONG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=aO5DPf0vebc'
    },
    {
      title: 'WYLD',
      artist: '태용 (TAEYONG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=T1W_G_1U8XQ'
    },
    {
      title: 'Storm',
      artist: '태용 (TAEYONG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=etIZPpEAuw4'
    }
  ],
  calm: [
    {
      title: '나의 바다에게',
      artist: '도영 (DOYOUNG)',
      youtubeUrl: 'https://www.youtube.com/watch?v=Lqy5kG1UOMo'
    },
    {
      title: '별밤 (Dear DREAMer)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=1F21YQJ5C44'
    },
    {
      title: '북극성 (Never Goodbye)',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=GhHsnZdWGDU'
    },
    {
      title: 'Coming Home',
      artist: 'NCT U (태일, 도영, 재현, 해찬)',
      youtubeUrl: 'https://www.youtube.com/watch?v=eDyXWo9zC4Y'
    },
    {
      title: 'Be There For You (너의 곁에)',
      artist: 'NCT DREAM (런쥔, 해찬, 천러)',
      youtubeUrl: 'https://www.youtube.com/watch?v=vV-G5vQyJdg'
    },
    {
      title: 'Like We Just Met',
      artist: 'NCT DREAM',
      youtubeUrl: 'https://www.youtube.com/watch?v=yWbB_r4qGgU'
    }
  ]
};

// Global namespace exposure
window.MoodCuratorDB = {
  EMOTIONS: EMOTIONS,
  KEYWORD_DICTIONARY: KEYWORD_DICTIONARY,
  QUOTES: QUOTES,
  MUSIC: MUSIC
};
