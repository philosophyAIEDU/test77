// PDF 생성을 위한 설정
window.jsPDF = window.jspdf.jsPDF;

document.getElementById('savePDF').addEventListener('click', async function() {
    // 폼 데이터 가져오기
    const name = document.getElementById('name').value;
    const position = document.getElementById('position').value;
    const introduction = document.getElementById('introduction').value;

    // 입력 확인
    if (!name || !position || !introduction) {
        alert('모든 필드를 입력해주세요.');
        return;
    }

    // PDF 생성
    const doc = new jsPDF();
    
    // 한글 폰트 설정
    doc.setFont('helvetica');
    
    // PDF 내용 작성
    doc.setFontSize(22);
    doc.text('자기소개서', 105, 20, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`이름: ${name}`, 20, 40);
    doc.text(`지원 직무: ${position}`, 20, 50);
    
    doc.setFontSize(14);
    doc.text('자기소개', 20, 70);
    
    // 자기소개 내용 줄바꿈 처리
    const splitIntroduction = doc.splitTextToSize(introduction, 170);
    doc.setFontSize(12);
    doc.text(splitIntroduction, 20, 80);
    
    // 현재 날짜 추가
    const today = new Date();
    const dateStr = today.toLocaleDateString('ko-KR');
    doc.setFontSize(10);
    doc.text(`작성일: ${dateStr}`, 20, doc.internal.pageSize.height - 20);
    
    // PDF 파일 다운로드
    doc.save(`자기소개서_${name}_${dateStr}.pdf`);
});

// 지원 현황 데이터
let applications = JSON.parse(localStorage.getItem('applications')) || [];

// 상태에 따른 클래스 매핑
const statusClasses = {
    '서류 제출': 'status-submitted',
    '서류 합격': 'status-document-pass',
    '면접 진행중': 'status-interviewing',
    '최종 합격': 'status-final-pass',
    '불합격': 'status-rejected'
};

// 모달 관련 요소
const modal = document.getElementById('applicationModal');
const addButton = document.getElementById('addApplication');
const closeButton = document.getElementById('closeModal');
const applicationForm = document.getElementById('applicationForm');

// 타임라인 렌더링 함수
function renderTimeline() {
    const timeline = document.getElementById('timeline');
    timeline.innerHTML = '';

    // 날짜순으로 정렬
    applications.sort((a, b) => new Date(b.date) - new Date(a.date));

    applications.forEach((app, index) => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `
            <div class="timeline-content">
                <div class="timeline-date">${new Date(app.date).toLocaleDateString('ko-KR')}</div>
                <div class="timeline-company">${app.companyName}</div>
                <div class="timeline-position">${app.position}</div>
                <div class="timeline-status ${statusClasses[app.status]}">${app.status}</div>
                <div class="timeline-actions">
                    <button onclick="editApplication(${index})" class="btn-secondary">수정</button>
                    <button onclick="deleteApplication(${index})" class="btn-secondary">삭제</button>
                </div>
            </div>
        `;
        timeline.appendChild(item);
    });

    // 로컬 스토리지에 저장
    localStorage.setItem('applications', JSON.stringify(applications));
}

// 모달 표시/숨김 함수
function showModal(editIndex = -1) {
    modal.style.display = 'block';
    if (editIndex >= 0) {
        const app = applications[editIndex];
        document.getElementById('companyName').value = app.companyName;
        document.getElementById('applicationPosition').value = app.position;
        document.getElementById('status').value = app.status;
        document.getElementById('date').value = app.date;
        applicationForm.dataset.editIndex = editIndex;
    } else {
        applicationForm.reset();
        applicationForm.dataset.editIndex = -1;
    }
}

function hideModal() {
    modal.style.display = 'none';
    applicationForm.reset();
}

// 지원 정보 수정 함수
function editApplication(index) {
    showModal(index);
}

// 지원 정보 삭제 함수
function deleteApplication(index) {
    if (confirm('이 지원 정보를 삭제하시겠습니까?')) {
        applications.splice(index, 1);
        renderTimeline();
    }
}

// 이벤트 리스너 등록
addButton.addEventListener('click', () => showModal());
closeButton.addEventListener('click', hideModal);

applicationForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
        companyName: document.getElementById('companyName').value,
        position: document.getElementById('applicationPosition').value,
        status: document.getElementById('status').value,
        date: document.getElementById('date').value
    };

    const editIndex = parseInt(applicationForm.dataset.editIndex);
    if (editIndex >= 0) {
        applications[editIndex] = formData;
    } else {
        applications.push(formData);
    }

    renderTimeline();
    hideModal();
});

// 초기 렌더링
renderTimeline();

// 면접 타이머 관련 요소
const timeOptions = document.querySelectorAll('.time-option');
const startButton = document.getElementById('startTimer');
const resetButton = document.getElementById('resetTimer');
const questionInput = document.getElementById('interviewQuestion');
const timeLeftDisplay = document.querySelector('.time-left');
const timerForeground = document.querySelector('.timer-foreground');
const currentQuestion = document.querySelector('.current-question');

// 알림음 생성
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

let selectedTime = 0;
let timeLeft = 0;
let timerInterval = null;
const circumference = 2 * Math.PI * 45; // SVG circle의 둘레

// 알림음 재생 함수
function playAlertSound() {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = 'sine';
    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.5;
    
    oscillator.start();
    
    // 0.5초 후 알림음 중지
    setTimeout(() => {
        oscillator.stop();
    }, 500);
}

// 시간을 분:초 형식으로 변환
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

// 타이머 업데이트 함수
function updateTimer() {
    timeLeft--;
    timeLeftDisplay.textContent = formatTime(timeLeft);
    
    // 프로그레스 바 업데이트
    const progress = (timeLeft / selectedTime) * circumference;
    timerForeground.style.strokeDashoffset = circumference - progress;
    
    if (timeLeft === 0) {
        clearInterval(timerInterval);
        playAlertSound();
        startButton.disabled = false;
        resetButton.disabled = true;
        timeOptions.forEach(btn => btn.disabled = false);
    }
}

// 타이머 시작 함수
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timeLeft = selectedTime;
    timeLeftDisplay.textContent = formatTime(timeLeft);
    currentQuestion.textContent = questionInput.value;
    
    startButton.disabled = true;
    resetButton.disabled = false;
    timeOptions.forEach(btn => btn.disabled = true);
    questionInput.disabled = true;
    
    timerInterval = setInterval(updateTimer, 1000);
}

// 타이머 초기화 함수
function resetTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timeLeft = selectedTime;
    timeLeftDisplay.textContent = formatTime(timeLeft);
    timerForeground.style.strokeDashoffset = circumference;
    
    startButton.disabled = false;
    resetButton.disabled = true;
    timeOptions.forEach(btn => btn.disabled = false);
    questionInput.disabled = false;
    currentQuestion.textContent = '';
}

// 이벤트 리스너 등록
timeOptions.forEach(button => {
    button.addEventListener('click', () => {
        timeOptions.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        selectedTime = parseInt(button.dataset.time);
        timeLeft = selectedTime;
        timeLeftDisplay.textContent = formatTime(timeLeft);
        startButton.disabled = !questionInput.value;
    });
});

questionInput.addEventListener('input', () => {
    startButton.disabled = !questionInput.value || !selectedTime;
});

startButton.addEventListener('click', startTimer);
resetButton.addEventListener('click', resetTimer);

// 초기 설정
timerForeground.style.strokeDasharray = circumference;
timerForeground.style.strokeDashoffset = circumference; 