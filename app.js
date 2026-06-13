/**
 * Mood Curator - Core Application Logic (ES5 Highly Compatible Version)
 */

// Global Error Handler for debugging locally
window.addEventListener('error', function(e) {
  alert('런타임 에러 발생:\n' + e.message + '\n\n파일: ' + e.filename + '\n줄번호: ' + e.lineno);
});

try {
  var db = window.MoodCuratorDB || {};
  var EMOTIONS = db.EMOTIONS;
  var KEYWORD_DICTIONARY = db.KEYWORD_DICTIONARY;
  var QUOTES = db.QUOTES;
  var MUSIC = db.MUSIC;

  if (!window.MoodCuratorDB) {
    alert('오류: database.js 파일이 올바르게 로드되지 않았습니다. window.MoodCuratorDB가 정의되지 않았습니다.');
  }

  // ==========================================================================
  // Application State
  // ==========================================================================
  var localRecords = [];
  try {
    var saved = localStorage.getItem('mood_curator_records');
    if (saved) {
      localRecords = JSON.parse(saved);
    }
  } catch (storageErr) {
    alert('로컬 스토리지를 사용할 수 없어 임시 메모리 모드로 작동합니다.');
  }

  var state = {
    selectedMood: null,
    activeSection: 'input',
    currentCuration: {
      moodKey: null,
      quote: null,
      music: null,
      diaryText: '',
      date: '' // YYYY-MM-DD
    },
    historyRecords: localRecords,
    calendarViewportDate: new Date()
  };

  // ==========================================================================
  // DOM Elements Cache
  // ==========================================================================
  var elements = {
    // Navigation
    logoBtn: document.getElementById('logo-btn'),
    navHome: document.getElementById('nav-home'),
    navHistory: document.getElementById('nav-history'),
    
    // Sections
    secInput: document.getElementById('section-input'),
    secLoading: document.getElementById('section-loading'),
    secResult: document.getElementById('section-result'),
    secHistory: document.getElementById('section-history'),
    
    // Input View
    moodGrid: document.getElementById('mood-grid'),
    diaryText: document.getElementById('diary-text'),
    charCounter: document.getElementById('char-counter'),
    btnAnalyze: document.getElementById('btn-analyze'),
    
    // Loading View
    loadingEmoji: document.getElementById('loading-emoji'),
    loadingSubText: document.getElementById('loading-sub-text'),
    loadingAura: document.getElementById('loading-aura'),
    
    // Result View
    resultEmoji: document.getElementById('result-emoji'),
    resultTitle: document.getElementById('result-title'),
    resultDesc: document.getElementById('result-desc'),
    curatedQuoteText: document.getElementById('curated-quote-text'),
    curatedQuoteMeta: document.getElementById('curated-quote-meta'),
    btnCopyQuote: document.getElementById('btn-copy-quote'),
    
    // YouTube Player elements
    musicCardLink: document.getElementById('music-card-link'),
    musicTitle: document.getElementById('music-title'),
    musicArtist: document.getElementById('music-artist'),
    musicCover: document.getElementById('music-cover'),
    
    // Result Actions
    btnBackInput: document.getElementById('btn-back-input'),
    btnSaveRecord: document.getElementById('btn-save-record'),
    
    // History View
    calendarTitle: document.getElementById('calendar-title'),
    calendarDays: document.getElementById('calendar-days'),
    btnPrevMonth: document.getElementById('btn-prev-month'),
    btnNextMonth: document.getElementById('btn-next-month'),
    
    // Stats
    statTotalCount: document.getElementById('stat-total-count'),
    statFrequentMood: document.getElementById('stat-frequent-mood'),
    statFrequentDesc: document.getElementById('stat-frequent-desc'),
    statMoodDistribution: document.getElementById('stat-mood-distribution'),
    
    // Modal
    recordModal: document.getElementById('record-modal'),
    modalDateTitle: document.getElementById('modal-date-title'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    modalMoodEmoji: document.getElementById('modal-mood-emoji'),
    modalMoodLabel: document.getElementById('modal-mood-label'),
    modalMoodTag: document.getElementById('modal-mood-tag'),
    modalDiaryContent: document.getElementById('modal-diary-content'),
    modalCuratedQuote: document.getElementById('modal-curated-quote'),
    modalCuratedAuthor: document.getElementById('modal-curated-author'),
    modalMusicTitle: document.getElementById('modal-music-title'),
    modalMusicArtist: document.getElementById('modal-music-artist'),
    modalMusicLink: document.getElementById('modal-music-link'),
    modalMusicCover: document.getElementById('modal-music-cover'),
    btnDeleteRecord: document.getElementById('btn-delete-record'),
    
    // Toast
    toastMessage: document.getElementById('toast-message'),
    toastText: document.getElementById('toast-text')
  };

  // Active modal record tracker (for deletion)
  var activeModalRecordDate = null;

  // ==========================================================================
  // Initialization
  // ==========================================================================
  function init() {
    setupEventListeners();
    updateNavigationUI();
    updateThemeColors('calm'); // Default theme styling at launch
  }

  // ==========================================================================
  // Event Listeners Setup
  // ==========================================================================
  function setupEventListeners() {
    // Navigation
    elements.logoBtn.addEventListener('click', function(e) {
      e.preventDefault();
      resetInputSection();
      navigateTo('input');
    });
    
    elements.navHome.addEventListener('click', function() {
      navigateTo('input');
    });
    
    elements.navHistory.addEventListener('click', function() {
      renderCalendar();
      renderStats();
      navigateTo('history');
    });

    // Input Section: Mood Selector
    elements.moodGrid.addEventListener('click', function(e) {
      var btn = e.target.closest('.mood-btn');
      if (!btn) return;
      
      // Toggle active classes
      var btns = document.querySelectorAll('.mood-btn');
      for (var i = 0; i < btns.length; i++) {
        btns[i].classList.remove('selected');
      }
      btn.classList.add('selected');
      
      state.selectedMood = btn.getAttribute('data-mood');
      
      // Subtly morph background based on mood select (instant preview)
      updateThemeColors(state.selectedMood);
    });

    // Input Section: Character Count
    elements.diaryText.addEventListener('input', function() {
      var len = elements.diaryText.value.length;
      elements.charCounter.textContent = len + ' / 500';
    });

    // Input Section: Submit Analysis
    elements.btnAnalyze.addEventListener('click', runMoodAnalysis);

    // Result Section: Back to input
    elements.btnBackInput.addEventListener('click', function() {
      navigateTo('input');
    });

    // Result Section: Copy Quote
    elements.btnCopyQuote.addEventListener('click', copyQuoteToClipboard);

    // Result Section: Save Curation Log
    elements.btnSaveRecord.addEventListener('click', saveCurrentRecord);

    // Calendar Section Navigation
    elements.btnPrevMonth.addEventListener('click', function() { adjustMonth(-1); });
    elements.btnNextMonth.addEventListener('click', function() { adjustMonth(1); });

    // Modal Dialog Actions
    elements.btnCloseModal.addEventListener('click', closeModal);
    elements.recordModal.addEventListener('click', function(e) {
      if (e.target === elements.recordModal) closeModal();
    });
    elements.btnDeleteRecord.addEventListener('click', deleteActiveModalRecord);
  }

  // ==========================================================================
  // Routing & Layout Utilities
  // ==========================================================================
  function navigateTo(sectionKey) {
    state.activeSection = sectionKey;
    
    // Section panels toggle
    var sections = {
      input: elements.secInput,
      loading: elements.secLoading,
      result: elements.secResult,
      history: elements.secHistory
    };

    for (var key in sections) {
      if (sections.hasOwnProperty(key)) {
        if (key === sectionKey) {
          sections[key].classList.add('active');
        } else {
          sections[key].classList.remove('active');
        }
      }
    }

    // Navigation menu updates
    updateNavigationUI();
  }

  // Theme transition logic via CSS variables updates
  function updateThemeColors(moodKey) {
    var mood = EMOTIONS[moodKey];
    if (!mood) return;

    document.documentElement.style.setProperty('--theme-color-1', mood.colorStart);
    document.documentElement.style.setProperty('--theme-color-2', mood.colorEnd);
    document.documentElement.style.setProperty('--theme-glow', mood.colorStart + '20');
  }

  function showToast(text, isSuccess) {
    if (isSuccess === undefined) isSuccess = true;
    elements.toastText.textContent = text;
    elements.toastMessage.querySelector('.toast-icon').textContent = isSuccess ? '✨' : '⚠️';
    elements.toastMessage.classList.add('show');
    
    setTimeout(function() {
      elements.toastMessage.classList.remove('show');
    }, 2500);
  }

  function resetInputSection() {
    state.selectedMood = null;
    var btns = document.querySelectorAll('.mood-btn');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.remove('selected');
    }
    elements.diaryText.value = '';
    elements.charCounter.textContent = '0 / 500';
    document.querySelector('#section-input .section-title').textContent = '오늘 하루는 어땠나요?';
    updateThemeColors('calm');
  }

  function runMoodAnalysis() {
    var diaryText = elements.diaryText.value.trim();
    var selectedMood = state.selectedMood;

    if (!selectedMood && !diaryText) {
      showToast('기분 아이콘을 선택하거나 일기를 작성해 주세요.', false);
      return;
    }

    navigateTo('loading');
    
    if (selectedMood) {
      elements.loadingEmoji.textContent = EMOTIONS[selectedMood].emoji;
    } else {
      elements.loadingEmoji.textContent = '🧠';
    }

    var messages = [
      '작성하신 문장 속에서 감정 단어를 추출하고 있습니다...',
      '마음의 기조와 감정 톤을 대조 분석하는 중입니다...',
      '오늘의 마음에 가장 어울리는 시(詩)와 곡을 선별하는 중...'
    ];
    
    var msgIdx = 0;
    elements.loadingSubText.textContent = messages[0];
    
    var msgInterval = setInterval(function() {
      msgIdx++;
      if (msgIdx < messages.length) {
        elements.loadingSubText.textContent = messages[msgIdx];
      }
    }, 800);

    setTimeout(function() {
      clearInterval(msgInterval);
      
      var curatedMoodKey = analyzeSentiment(diaryText, selectedMood);
      
      var quoteList = QUOTES[curatedMoodKey];
      var musicList = MUSIC[curatedMoodKey];
      
      var randomQuote = quoteList[Math.floor(Math.random() * quoteList.length)];
      var randomMusic = musicList[Math.floor(Math.random() * musicList.length)];
      
      var targetDateStr = state.currentCuration.date || getLocalDateString(new Date());

      state.currentCuration = {
        moodKey: curatedMoodKey,
        quote: randomQuote,
        music: randomMusic,
        diaryText: diaryText,
        date: targetDateStr
      };

      renderResultView(state.currentCuration);
      navigateTo('result');

    }, 2400);
  }

  function analyzeSentiment(text, selectedMood) {
    if (!text) {
      return selectedMood || 'calm';
    }

    var scores = {
      happy: 0,
      calm: 0,
      fluttery: 0,
      tired: 0,
      sad: 0,
      angry: 0
    };

    var textLower = text.toLowerCase();
    
    for (var moodKey in KEYWORD_DICTIONARY) {
      if (KEYWORD_DICTIONARY.hasOwnProperty(moodKey)) {
        var keywords = KEYWORD_DICTIONARY[moodKey];
        for (var i = 0; i < keywords.length; i++) {
          var keyword = keywords[i];
          var pos = textLower.indexOf(keyword);
          while (pos !== -1) {
            scores[moodKey] += 1;
            pos = textLower.indexOf(keyword, pos + 1);
          }
        }
      }
    }

    if (selectedMood && scores[selectedMood] !== undefined) {
      scores[selectedMood] += 3.5;
    }

    var maxMood = selectedMood || 'calm';
    var maxScore = -1;

    for (var mKey in scores) {
      if (scores.hasOwnProperty(mKey)) {
        var score = scores[mKey];
        if (score > maxScore && score > 0) {
          maxScore = score;
          maxMood = mKey;
        }
      }
    }

    return maxMood;
  }

  function getLocalDateString(dateObj) {
    var yyyy = dateObj.getFullYear();
    var mm = String(dateObj.getMonth() + 1);
    if (mm.length < 2) mm = '0' + mm;
    var dd = String(dateObj.getDate());
    if (dd.length < 2) dd = '0' + dd;
    return yyyy + '-' + mm + '-' + dd;
  }

  function getYoutubeVideoId(url) {
    if (!url) return '';
    var regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    var match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : '';
  }

  function renderResultView(curationData) {
    var mood = EMOTIONS[curationData.moodKey];
    updateThemeColors(curationData.moodKey);

    elements.resultEmoji.textContent = mood.emoji;
    elements.resultTitle.textContent = mood.label + '의 여울';
    elements.resultDesc.textContent = mood.description;

    elements.curatedQuoteText.innerHTML = curationData.quote.text.replace(/\n/g, '<br>');
    elements.curatedQuoteMeta.textContent = curationData.quote.author + ', <' + curationData.quote.source + '>';

    elements.musicTitle.textContent = curationData.music.title;
    elements.musicArtist.textContent = curationData.music.artist;
    
    elements.musicCardLink.href = curationData.music.youtubeUrl;

    var videoId = getYoutubeVideoId(curationData.music.youtubeUrl);
    if (videoId && elements.musicCover) {
      elements.musicCover.src = 'https://img.youtube.com/vi/' + videoId + '/hqdefault.jpg';
      elements.musicCover.style.display = 'block';
    } else if (elements.musicCover) {
      elements.musicCover.src = '';
      elements.musicCover.style.display = 'none';
    }

    var existingRecordIndex = -1;
    for (var i = 0; i < state.historyRecords.length; i++) {
      if (state.historyRecords[i].date === curationData.date) {
        existingRecordIndex = i;
        break;
      }
    }

    if (existingRecordIndex !== -1) {
      elements.btnSaveRecord.innerHTML = '\
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">\
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>\
          <polyline points="17 21 17 13 7 13 7 21"/>\
          <polyline points="7 3 7 8 15 8"/>\
        </svg>\
        오늘 기록 덮어쓰기\
      ';
    } else {
      elements.btnSaveRecord.innerHTML = '\
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">\
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>\
          <polyline points="17 21 17 13 7 13 7 21"/>\
          <polyline points="7 3 7 8 15 8"/>\
        </svg>\
        오늘의 큐레이션 저장하기\
      ';
    }
  }

  function copyQuoteToClipboard() {
    var quoteText = elements.curatedQuoteText.innerText;
    var quoteMeta = elements.curatedQuoteMeta.textContent;
    var combined = quoteText + '\n\n— ' + quoteMeta;

    navigator.clipboard.writeText(combined)
      .then(function() {
        showToast('시 구절이 클립보드에 복사되었습니다.');
      })
      .catch(function() {
        showToast('복사에 실패했습니다.', false);
      });
  }

  function saveCurrentRecord() {
    var newRecord = {};
    for (var key in state.currentCuration) {
      if (state.currentCuration.hasOwnProperty(key)) {
        newRecord[key] = state.currentCuration[key];
      }
    }

    var existingIndex = -1;
    for (var i = 0; i < state.historyRecords.length; i++) {
      if (state.historyRecords[i].date === newRecord.date) {
        existingIndex = i;
        break;
      }
    }
    
    if (existingIndex !== -1) {
      state.historyRecords[existingIndex] = newRecord;
      showToast('감정 기록이 업데이트되었습니다.');
    } else {
      state.historyRecords.push(newRecord);
      showToast('감정 기록이 달력에 저장되었습니다.');
    }

    localStorage.setItem('mood_curator_records', JSON.stringify(state.historyRecords));
    
    setTimeout(function() {
      state.currentCuration.date = '';
      renderCalendar();
      renderStats();
      navigateTo('history');
    }, 1000);
  }

  function renderCalendar() {
    var activeDate = state.calendarViewportDate;
    var year = activeDate.getFullYear();
    var month = activeDate.getMonth();

    elements.calendarTitle.textContent = year + '년 ' + (month + 1) + '월';
    elements.calendarDays.innerHTML = '';

    var firstDayIndex = new Date(year, month, 1).getDay();
    var totalDays = new Date(year, month + 1, 0).getDate();

    for (var i = 0; i < firstDayIndex; i++) {
      var emptyCell = document.createElement('div');
      emptyCell.classList.add('calendar-day', 'empty');
      elements.calendarDays.appendChild(emptyCell);
    }

    var todayStr = getLocalDateString(new Date());
    
    var makeDayCallback = function(dStr, rec) {
      return function() {
        openRecordModal(rec);
      };
    };

    var makeEmptyDayCallback = function(dStr, y, m, d) {
      return function() {
        var cellDate = new Date(y, m, d);
        var todayNoTime = new Date();
        todayNoTime.setHours(0,0,0,0);
        
        if (cellDate <= todayNoTime) {
          resetInputSection();
          state.currentCuration.date = dStr;
          document.querySelector('#section-input .section-title').textContent = (m + 1) + '월 ' + d + '일의 일기 작성';
          navigateTo('input');
        } else {
          showToast('미래의 일기는 작성할 수 없습니다.', false);
        }
      };
    };

    for (var day = 1; day <= totalDays; day++) {
      var dateStr = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      
      var record = null;
      for (var rIdx = 0; rIdx < state.historyRecords.length; rIdx++) {
        if (state.historyRecords[rIdx].date === dateStr) {
          record = state.historyRecords[rIdx];
          break;
        }
      }

      var dayCell = document.createElement('div');
      dayCell.classList.add('calendar-day');
      
      if (dateStr === todayStr) {
        dayCell.classList.add('today');
      }

      var numSpan = document.createElement('span');
      numSpan.classList.add('day-number');
      numSpan.textContent = day;
      dayCell.appendChild(numSpan);

      if (record) {
        dayCell.classList.add('has-record');
        var mood = EMOTIONS[record.moodKey];
        dayCell.style.setProperty('--record-theme-color', mood.colorStart);

        var emojiSpan = document.createElement('span');
        emojiSpan.classList.add('day-emoji');
        emojiSpan.textContent = mood.emoji;
        dayCell.appendChild(emojiSpan);
        
        dayCell.addEventListener('click', makeDayCallback(dateStr, record));
      } else {
        dayCell.addEventListener('click', makeEmptyDayCallback(dateStr, year, month, day));
      }

      elements.calendarDays.appendChild(dayCell);
    }
  }

  function adjustMonth(offset) {
    var viewport = state.calendarViewportDate;
    state.calendarViewportDate = new Date(viewport.getFullYear(), viewport.getMonth() + offset, 1);
    renderCalendar();
  }

  function renderStats() {
    var records = state.historyRecords;
    var count = records.length;
    
    elements.statTotalCount.textContent = count;

    var moodCounts = {
      happy: 0,
      calm: 0,
      fluttery: 0,
      tired: 0,
      sad: 0,
      angry: 0
    };

    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (moodCounts[r.moodKey] !== undefined) {
        moodCounts[r.moodKey]++;
      }
    }

    var frequentMoodKey = null;
    var maxVal = 0;
    
    for (var key in moodCounts) {
      if (moodCounts.hasOwnProperty(key)) {
        var val = moodCounts[key];
        if (val > maxVal) {
          maxVal = val;
          frequentMoodKey = key;
        }
      }
    }

    if (frequentMoodKey && maxVal > 0) {
      var mood = EMOTIONS[frequentMoodKey];
      elements.statFrequentMood.innerHTML = mood.emoji + ' <span style="font-size:1.5rem; font-weight:600; font-family:var(--font-body);">' + mood.label + '</span>';
      elements.statFrequentDesc.textContent = '총 ' + maxVal + '일 동안 느꼈습니다. 당신이 가장 많이 지나온 감정의 자리입니다.';
    } else {
      elements.statFrequentMood.textContent = '—';
      elements.statFrequentDesc.textContent = '아직 저장된 감정 기록이 충분치 않습니다.';
    }

    elements.statMoodDistribution.innerHTML = '';
    
    var makeBarAnimation = function(barEl, pct) {
      return function() {
        if (barEl) barEl.style.width = pct + '%';
      };
    };

    for (var moodKey in EMOTIONS) {
      if (EMOTIONS.hasOwnProperty(moodKey)) {
        var mood = EMOTIONS[moodKey];
        var val = moodCounts[moodKey] || 0;
        var percentage = count > 0 ? Math.round((val / count) * 100) : 0;

        var barItem = document.createElement('div');
        barItem.classList.add('mood-dist-item');

        barItem.innerHTML = '\
          <span class="mood-dist-emoji" title="' + mood.label + '">' + mood.emoji + '</span>\
          <div class="mood-dist-bar-wrapper">\
            <div class="mood-dist-bar" style="width: 0%; background: linear-gradient(90deg, ' + mood.colorStart + ', ' + mood.colorEnd + ');"></div>\
          </div>\
          <span class="mood-dist-pct">' + percentage + '%</span>\
        ';

        elements.statMoodDistribution.appendChild(barItem);

        var barEl = barItem.querySelector('.mood-dist-bar');
        setTimeout(makeBarAnimation(barEl, percentage), 100);
      }
    }
  }

  function openRecordModal(record) {
    activeModalRecordDate = record.date;
    var parts = record.date.split('-');
    elements.modalDateTitle.textContent = parts[0] + '년 ' + parseInt(parts[1]) + '월 ' + parseInt(parts[2]) + '일의 감정';

    var mood = EMOTIONS[record.moodKey];
    elements.modalMoodEmoji.textContent = mood.emoji;
    elements.modalMoodLabel.textContent = mood.label;
    elements.modalMoodTag.style.borderColor = mood.colorStart;
    elements.modalMoodTag.style.boxShadow = '0 0 10px ' + mood.colorStart + '25';

    elements.modalDiaryContent.textContent = record.diaryText || '작성된 일기 텍스트가 없습니다.';
    elements.modalDiaryContent.style.borderLeftColor = mood.colorStart;

    elements.modalCuratedQuote.innerHTML = record.quote.text.replace(/\n/g, '<br>');
    elements.modalCuratedAuthor.textContent = record.quote.author + ', <' + record.quote.source + '>';

    elements.modalMusicTitle.textContent = record.music.title;
    elements.modalMusicArtist.textContent = record.music.artist;
    elements.modalMusicLink.href = record.music.youtubeUrl;

    var videoId = getYoutubeVideoId(record.music.youtubeUrl);
    if (videoId && elements.modalMusicCover) {
      elements.modalMusicCover.src = 'https://img.youtube.com/vi/' + videoId + '/hqdefault.jpg';
      elements.modalMusicCover.style.display = 'block';
    } else if (elements.modalMusicCover) {
      elements.modalMusicCover.src = '';
      elements.modalMusicCover.style.display = 'none';
    }

    elements.recordModal.classList.add('show');
  }

  function closeModal() {
    elements.recordModal.classList.remove('show');
    activeModalRecordDate = null;
  }

  function deleteActiveModalRecord() {
    if (!activeModalRecordDate) return;

    if (confirm('이 감정 일기 기록을 영구히 삭제하시겠습니까?')) {
      var filtered = [];
      for (var i = 0; i < state.historyRecords.length; i++) {
        if (state.historyRecords[i].date !== activeModalRecordDate) {
          filtered.push(state.historyRecords[i]);
        }
      }
      state.historyRecords = filtered;
      localStorage.setItem('mood_curator_records', JSON.stringify(state.historyRecords));
      
      showToast('기록이 삭제되었습니다.', false);
      closeModal();
      
      renderCalendar();
      renderStats();
    }
  }

  function updateNavigationUI() {
    if (state.activeSection === 'input' || state.activeSection === 'result' || state.activeSection === 'loading') {
      elements.navHome.classList.add('active');
      elements.navHistory.classList.remove('active');
    } else if (state.activeSection === 'history') {
      elements.navHome.classList.remove('active');
      elements.navHistory.classList.add('active');
    }
  }

  // Run the application
  init();

} catch (globalErr) {
  alert('코드 실행 실패 (오류):\n' + globalErr.stack);
}
