// ========================
// 1. O'ZGARUVCHILAR
// ========================

let testData = [];
let currentQuestionIndex = 0;
let userAnswers = {};
let results = {
    correct: 0,
    incorrect: 0
};

// ========================
// 2. DOM ELEMENTLARI
// ========================

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const resultMessage = document.getElementById('result-message');
const progressBar = document.getElementById('progress-bar');
const progressText = document.getElementById('progress-text');
const currentQuestionEl = document.getElementById('current-question');
const correctCountEl = document.getElementById('correct-count');
const incorrectCountEl = document.getElementById('incorrect-count');
const totalQuestionsEl = document.getElementById('total-questions');
const checkBtn = document.getElementById('check-btn');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const finishBtn = document.getElementById('finish-btn');
const jumpBtn = document.getElementById('jump-btn');
const questionsGrid = document.getElementById('questions-grid');

// ========================
// 3. DASTLABKI YUKLASH
// ========================

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM yuklandi, test boshlanmoqda...');
    loadTestData();
});

// ========================
// 4. TEST MA'LUMOTLARINI YUKLASH
// ========================

function loadTestData() {
    console.log('JSON fayl yuklanmoqda...');
    
    // Agar data.json bo'lsa undan, bo'lmasa namuna yaratish
    fetch('data.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('data.json topilmadi');
            }
            return response.json();
        })
        .then(data => {
            console.log('JSON yuklandi, savollar soni:', data.length);
            testData = data;
            initializeTest();
            initializeEventListeners();
        })
        .catch(error => {
            console.log('Xato:', error.message, '- Namuna ma\'lumot yaratilmoqda');
            createSampleData();
            initializeTest();
            initializeEventListeners();
        });
}

// ========================
// 5. TESTNI BOSHLASH
// ========================

function initializeTest() {
    console.log('Test boshlanyapti...');
    
    // Ma'lumotlarni ko'rsatish
    totalQuestionsEl.textContent = testData.length;
    correctCountEl.textContent = '0';
    incorrectCountEl.textContent = '0';
    
    // Birinchi savolni ko'rsatish
    displayQuestion(currentQuestionIndex);
    
    // Progressni yangilash
    updateProgress();
    
    // Tugmalarni yangilash
    updateButtons();
    
    console.log('Test boshlandi. Birinchi savol ko\'rsatildi.');
}

// ========================
// 6. SAVOLNI KO'RSATISH (MUHIM!)
// ========================

function displayQuestion(index) {
    console.log(`Savol ${index + 1} ko'rsatilmoqda...`);
    
    const question = testData[index];
    questionText.textContent = `${index + 1}. ${question.question}`;
    
    // Variantlarni tozalash
    optionsContainer.innerHTML = '';
    
    // Har bir variantni yaratish
    question.options.forEach((optionText, optionIndex) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        
        // Agar bu savolga javob berilgan bo'lsa
        const isAnswered = userAnswers[index] !== undefined;
        
        if (isAnswered) {
            optionDiv.classList.add('disabled');
            
            // To'g'ri javobni belgilash
            if (optionIndex === question.correctAnswer) {
                optionDiv.classList.add('correct');
            }
            // Noto'g'ri tanlangan javobni belgilash
            else if (userAnswers[index] === optionIndex) {
                optionDiv.classList.add('incorrect');
            }
        }
        
        // HTML yaratish
        optionDiv.innerHTML = `
            <input type="radio" 
                   id="option_${index}_${optionIndex}" 
                   name="question_${index}" 
                   value="${optionIndex}"
                   ${userAnswers[index] === optionIndex ? 'checked' : ''}
                   ${isAnswered ? 'disabled' : ''}>
            <label for="option_${index}_${optionIndex}">${optionText}</label>
        `;
        
        // AGAR JAVOB BERILMAGAN BO'LSA - variantni tanlash imkoniyati
        if (!isAnswered) {
            optionDiv.addEventListener('click', function() {
                console.log(`Savol ${index + 1}, Variant ${optionIndex + 1} tanlandi`);
                selectOption(index, optionIndex);
            });
            
            // Radio inputga ham event qo'shish
            const radioInput = optionDiv.querySelector('input');
            radioInput.addEventListener('click', function(e) {
                e.stopPropagation();
                console.log(`Radio tanlandi: Savol ${index + 1}, Variant ${optionIndex + 1}`);
                selectOption(index, optionIndex);
            });
        }
        
        optionsContainer.appendChild(optionDiv);
    });
    
    // Natija xabarini yangilash
    updateResultMessage(index);
    
    // Progress va raqamlarni yangilash
    currentQuestionEl.textContent = index + 1;
    updateProgress();
    
    console.log(`Savol ${index + 1} muvaffaqiyatli ko'rsatildi`);
}

// ========================
// 7. VARIANTNI TANLASH (MUHIM!)
// ========================

function selectOption(questionIndex, optionIndex) {
    console.log(`selectOption chaqirildi: Savol ${questionIndex + 1}, Variant ${optionIndex + 1}`);
    
    // Agar bu savolga allaqachon javob berilgan bo'lsa, hech narsa qilma
    if (userAnswers[questionIndex] !== undefined) {
        console.log('Bu savolga allaqachon javob berilgan');
        return;
    }
    
    // Foydalanuvchi tanlagan javobni saqlash
    userAnswers[questionIndex] = optionIndex;
    console.log(`Javob saqlandi: userAnswers[${questionIndex}] = ${optionIndex}`);
    
    // Barcha variantlarni disabled qilish
    const allOptions = document.querySelectorAll('.option');
    allOptions.forEach(opt => {
        opt.classList.add('disabled');
        const input = opt.querySelector('input');
        if (input) input.disabled = true;
    });
    
    // DARHOL JAVOBNI TEKSHIRISH
    checkAnswer(questionIndex);
    
    // Tugmalarni yangilash
    updateButtons();
}

// ========================
// 8. JAVOBNI TEKSHIRISH (MUHIM!)
// ========================

function checkAnswer(questionIndex) {
    console.log(`checkAnswer chaqirildi: Savol ${questionIndex + 1}`);
    
    const question = testData[questionIndex];
    const selectedOption = userAnswers[questionIndex];
    
    if (selectedOption === undefined) {
        console.log('Javob tanlanmagan');
        return;
    }
    
    // To'g'ri yoki noto'g'riligini tekshirish
    const isCorrect = selectedOption === question.correctAnswer;
    console.log(`Natija: ${isCorrect ? 'TO\'G\'RI' : 'NOTO\'G\'RI'}`);
    
    // Natijani yangilash
    if (isCorrect) {
        results.correct++;
        correctCountEl.textContent = results.correct;
    } else {
        results.incorrect++;
        incorrectCountEl.textContent = results.incorrect;
    }
    
    // To'g'ri va noto'g'ri variantlarni rang bilan ko'rsatish
    highlightCorrectAndIncorrect(questionIndex);
    
    // Natija xabarini ko'rsatish
    showResultMessage(isCorrect, question.explanation);
    
    // "Keyingi" tugmasini yoqish
    nextBtn.disabled = false;
    
    console.log(`Natija saqlandi: To'g'ri=${results.correct}, Noto'g'ri=${results.incorrect}`);
}

// ========================
// 9. VARIANTLARNI RANGLAR BILAN BELGILASH
// ========================

function highlightCorrectAndIncorrect(questionIndex) {
    const question = testData[questionIndex];
    const selectedOption = userAnswers[questionIndex];
    
    // Barcha variantlarni olish
    const allOptions = document.querySelectorAll('.option');
    
    allOptions.forEach((option, optionIndex) => {
        // To'g'ri javobni yashil qilish
        if (optionIndex === question.correctAnswer) {
            option.classList.add('correct');
        }
        // Noto'g'ri tanlangan javobni qizil qilish
        else if (optionIndex === selectedOption) {
            option.classList.add('incorrect');
        }
    });
}

// ========================
// 10. NATIJA XABARINI KO'RSATISH
// ========================

function showResultMessage(isCorrect, explanation) {
    console.log('showResultMessage chaqirildi');
    
    let message = '';
    
    if (isCorrect) {
        message = '✅ To\'g\'ri!';
        if (explanation) {
            message += ' ' + explanation;
        }
        resultMessage.className = 'result-message correct';
    } else {
        message = '❌ Noto\'g\'ri!';
        if (explanation) {
            message += ' ' + explanation;
        }
        resultMessage.className = 'result-message incorrect';
    }
    
    resultMessage.textContent = message;
    resultMessage.style.display = 'block';
    
    console.log('Natija xabari ko\'rsatildi:', message);
}

// ========================
// 11. NATIJA XABARINI YANGILASH
// ========================

function updateResultMessage(index) {
    if (userAnswers[index] !== undefined) {
        const question = testData[index];
        const isCorrect = userAnswers[index] === question.correctAnswer;
        showResultMessage(isCorrect, question.explanation);
    } else {
        resultMessage.style.display = 'none';
    }
}

// ========================
// 12. PROGRESSNI YANGILASH
// ========================

function updateProgress() {
    const progress = ((currentQuestionIndex + 1) / testData.length) * 100;
    progressBar.style.width = `${progress}%`;
    progressText.textContent = `${currentQuestionIndex + 1}/${testData.length}`;
}

// ========================
// 13. TUGMALARNI YANGILASH
// ========================

function updateButtons() {
    // Oldingi tugma
    prevBtn.disabled = currentQuestionIndex === 0;
    
    // Keyingi tugma
    nextBtn.disabled = currentQuestionIndex === testData.length - 1;
    
    // Tekshirish tugmasi (endi kerak emas, avtomatik tekshiradi)
    checkBtn.style.display = 'none'; // Yashirish, chunki avtomatik
}

// ========================
// 14. EVENT LISTENERLAR
// ========================

function initializeEventListeners() {
    console.log('Event listenerlar o\'rnatilmoqda...');
    
    // Keyingi savol
    nextBtn.addEventListener('click', function() {
        console.log('"Keyingi" tugmasi bosildi');
        if (currentQuestionIndex < testData.length - 1) {
            currentQuestionIndex++;
            displayQuestion(currentQuestionIndex);
            updateButtons();
        }
    });
    
    // Oldingi savol
    prevBtn.addEventListener('click', function() {
        console.log('"Oldingi" tugmasi bosildi');
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            displayQuestion(currentQuestionIndex);
            updateButtons();
        }
    });
    
    // Yakunlash
    finishBtn.addEventListener('click', function() {
        console.log('"Yakunlash" tugmasi bosildi');
        showResults();
    });
    
    // Tekshirish (endi kerak emas, lekin saqlab qo'yamiz)
    checkBtn.addEventListener('click', function() {
        console.log('"Tekshirish" tugmasi bosildi');
        checkAnswer(currentQuestionIndex);
    });
    
    console.log('Event listenerlar muvaffaqiyatli o\'rnatildi');
}

// ========================
// 15. NAMUNA MA'LUMOT YARATISH
// ========================

function createSampleData() {
    console.log('Namuna ma\'lumot yaratilmoqda...');
    
    for (let i = 1; i <= 10; i++) { // Test uchun 10 ta savol
        testData.push({
            id: i,
            question: `Test savol ${i}: ШНК 2.01.02-04 га ўзгартириш қачон киритилган?`,
            options: [
                "2010 йил 9 октябрda",
                "2024 йил 3 мартda",
                "2019 йил 3 сентябрda",
                "2020 йил 22 январda"
            ],
            correctAnswer: i % 4, // Har xil javoblar
            explanation: `Bu ${i}-savol uchun tushuntirish. To'g'ri javob: ${i % 4 + 1}-variant.`
        });
    }
    
    console.log('Namuna ma\'lumot yaratildi:', testData.length, 'ta savol');
}

// ========================
// 16. NATIJALARNI KO'RSATISH
// ========================

function showResults() {
    const totalAnswered = Object.keys(userAnswers).length;
    const percentage = totalAnswered > 0 ? Math.round((results.correct / totalAnswered) * 100) : 0;
    
    alert(`Test yakunlandi!\n\nTo'g'ri javoblar: ${results.correct}\nNoto'g'ri javoblar: ${results.incorrect}\nJami javob berildi: ${totalAnswered}\nNatija: ${percentage}%`);
    
    // Qayta boshlash imkoniyati
    if (confirm("Testni qayta boshlashni xohlaysizmi?")) {
        restartTest();
    }
}

// ========================
// 17. QAYTA BOSHLASH
// ========================

function restartTest() {
    console.log('Test qayta boshlanmoqda...');
    
    currentQuestionIndex = 0;
    userAnswers = {};
    results = { correct: 0, incorrect: 0 };
    
    correctCountEl.textContent = '0';
    incorrectCountEl.textContent = '0';
    
    displayQuestion(currentQuestionIndex);
    updateButtons();
    
    console.log('Test qayta boshlanmoqda');
}

// ========================
// 18. DEBUG FUNKSIYALARI
// ========================

// Konsolda holatni ko'rish uchun
function debugInfo() {
    console.log('=== DEBUG INFO ===');
    console.log('Joriy savol:', currentQuestionIndex + 1);
    console.log('Javob berilgan savollar:', Object.keys(userAnswers).length);
    console.log('To\'g\'ri javoblar:', results.correct);
    console.log('Noto\'g\'ri javoblar:', results.incorrect);
    console.log('userAnswers:', userAnswers);
    console.log('==================');
}

// F12 konsolda debugInfo() deb yozsangiz, ma'lumotlarni ko'rasiz
window.debugInfo = debugInfo;