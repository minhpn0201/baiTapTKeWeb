// Cấu hình dữ liệu các màn chơi
const levels = [
    {
        id: 1,
        title: "Level 1: Xử lý tràn nội dung (Overflow)",
        desc: "Đoạn văn bản đang bị tràn ra khỏi hộp. Hãy sử dụng thuộc tính `overflow` để ẩn phần thừa đi (hidden) hoặc tạo thanh cuộn (scroll).",
        keywords: ["overflow", "hidden/scroll"],
        // HTML hiển thị trong khung Preview
        levelHTML: `
            <div class="overflow-box">
                Đây là một đoạn văn bản rất dài. Nó dài đến mức vượt quá kích thước của cái hộp này. 
                Nếu bạn không xử lý, nó sẽ tràn ra ngoài trông rất xấu. 
                Hãy dùng CSS để nhốt nó lại!
            </div>
        `,
        // Code gợi ý cho editor
        placeholder: ".overflow-box { ... }",
        // Đáp án chuẩn (dùng khi người dùng đầu hàng)
        solution: ".overflow-box {\n    overflow: hidden;\n}",
        // Hàm kiểm tra logic riêng cho bài này
        checkFunc: (cssRules) => {
            const validValues = ['hidden', 'scroll', 'auto'];
            for (let rule of cssRules) {
                if (rule.selectorText && rule.selectorText.includes('.overflow-box')) {
                    const val = rule.style.overflow;
                    if (validValues.includes(val)) return true;
                }
            }
            return false;
        }
    },
    {
        id: 2,
        title: "Level 2: Hiệu ứng tương tác (Hover & Active)",
        desc: "Hãy tạo hiệu ứng cho nút bấm: <br>1. Khi di chuột vào (<b>:hover</b>): Nền đổi màu <b>đỏ (red)</b>. <br>2. Khi nhấn giữ chuột (<b>:active</b>): Nền đổi màu <b>xanh lá (green)</b>, chữ màu <b>vàng (yellow)</b> và thu nhỏ nút (<b>scale 0.95</b>).",
        keywords: [":hover", ":active", "background-color", "color", "transform"],
        levelHTML: `<button class="btn">Giỏi bấm thử vào đây xem</button>`,
        placeholder: ".btn:hover { ... }\n.btn:active { ... }",
        solution: ".btn:hover {\n    background-color: red;\n}\n.btn:active {\n    background-color: green;\n    color: yellow;\n    transform: scale(0.95);\n}",
        checkFunc: (cssRules) => {
            let hasHover = false;
            let hasActive = false;
            
            for (let rule of cssRules) {
                if (!rule.selectorText) continue;
                
                // Kiểm tra hover: nền đỏ
                if (rule.selectorText.includes('.btn:hover')) {
                    const bg = rule.style.backgroundColor;
                    // Chấp nhận red, rgb(255, 0, 0)
                    if (bg === 'red' || bg === 'rgb(255, 0, 0)') {
                        hasHover = true;
                    }
                }
                
                // Kiểm tra active: nền xanh lá, chữ vàng, scale 0.95
                if (rule.selectorText.includes('.btn:active')) {
                    const bg = rule.style.backgroundColor;
                    const color = rule.style.color;
                    const transform = rule.style.transform;
                    
                    // Check màu xanh (green hoặc lime đều chấp nhận)
                    const isGreen = (bg === 'green' || bg === 'rgb(0, 128, 0)' || bg === 'lime' || bg === 'rgb(0, 255, 0)');
                    // Check màu vàng
                    const isYellow = (color === 'yellow' || color === 'rgb(255, 255, 0)');
                    // Check scale (có thể trình duyệt trả về matrix, nhưng check chuỗi scale cho đơn giản)
                    // Một số trình duyệt tự convert scale(0.95) thành matrix(0.95, 0, 0, 0.95, 0, 0)
                    // Nên ta kiểm tra sự tồn tại của thuộc tính transform là chính, hoặc check value
                    const hasScale = transform && (transform.includes('scale(0.95)') || transform.includes('matrix') || transform.includes('0.95'));
                    
                    if (isGreen && hasScale) { // Yêu cầu chính là Green và Scale, Color Yellow có thể du di hoặc bắt buộc tùy bạn
                         hasActive = true;
                    }
                }
            }
            return hasHover && hasActive;
        }
    },
    {
        id: 3,
        title: "Level 3: Pseudo-elements (::before & ::after)",
        desc: "Hãy dùng <b>::before</b> và <b>::after</b> để chèn dấu ngoặc kép <b>\"</b> vào trước và sau câu danh ngôn. <br><i>(Sau khi làm xong, hãy thử bôi đen văn bản để thấy dấu ngoặc kép không được chọn!)</i>",
        keywords: ["::before", "::after", "content"],
        levelHTML: `<h2 class="quote-text" style="font-family: serif; font-style: italic; color: #333;">Learning CSS is fun</h2>`,
        placeholder: ".quote-text::before { ... }\n.quote-text::after { ... }",
        solution: `.quote-text::before {\n    content: '"';\n    color: red;\n}\n.quote-text::after {\n    content: '"';\n    color: red;\n}`,
        checkFunc: (cssRules) => {
            let hasBefore = false;
            let hasAfter = false;

            for (let rule of cssRules) {
                if (!rule.selectorText) continue;

                // Chuẩn hóa selector để dễ so sánh (xóa dấu cách thừa)
                const selector = rule.selectorText.toLowerCase().replace(/\s/g, '');

                // Kiểm tra ::before (có thuộc tính content)
                if (selector.includes('.quote-text::before') || selector.includes('.quote-text:before')) {
                    if (rule.style.content && rule.style.content !== 'none' && rule.style.content !== '') {
                        hasBefore = true;
                    }
                }

                // Kiểm tra ::after (có thuộc tính content)
                if (selector.includes('.quote-text::after') || selector.includes('.quote-text:after')) {
                    if (rule.style.content && rule.style.content !== 'none' && rule.style.content !== '') {
                        hasAfter = true;
                    }
                }
            }
            return hasBefore && hasAfter;
        }
    }
];

let currentLevelIndex = 0;
let wrongAttempts = 0; // Đếm số lần sai

// --- HÀM KHỞI TẠO LEVEL ---
function loadLevel(index) {
    const level = levels[index];
    
    // 1. Reset trạng thái
    wrongAttempts = 0;
    document.getElementById("next-btn").classList.add("hidden");
    document.getElementById("show-answer-btn").classList.add("hidden");
    document.getElementById("result-message").innerHTML = "";
    document.getElementById("user-css-output").innerHTML = "";
    document.getElementById("css-input").value = "";
    
    // 2. Cập nhật nội dung đề bài
    document.getElementById("level-title").innerText = level.title;
    document.getElementById("level-desc").innerHTML = level.desc; // Dùng innerHTML để hiển thị thẻ <br>, <b>
    
    // 3. Hiển thị từ khóa dạng thẻ
    const keywordsHTML = level.keywords.map(k => `<span class="keyword-tag">${k}</span>`).join("");
    document.getElementById("level-keywords").innerHTML = keywordsHTML;

    // 4. Cập nhật Placeholder cho Editor
    document.getElementById("css-input").placeholder = level.placeholder;

    // 5. Cập nhật HTML trong khung Preview (QUAN TRỌNG)
    document.getElementById("preview-container").innerHTML = level.levelHTML;

    // 6. Cập nhật thanh tiến trình
    const progress = ((index) / levels.length) * 100;
    document.getElementById("progress-fill").style.width = `${progress}%`;
}

// --- HÀM KIỂM TRA ĐÁP ÁN ---
function checkAnswer() {
    const userCode = document.getElementById("css-input").value;
    const styleTag = document.getElementById("user-css-output");
    styleTag.innerHTML = userCode;

    const currentLevel = levels[currentLevelIndex];
    const messageElement = document.getElementById("result-message");
    
    let isCorrect = false;

    try {
        // Lấy danh sách rules trình duyệt đã đọc được
        const sheet = styleTag.sheet;
        const rules = sheet.cssRules || sheet.rules;
        
        // Gọi hàm kiểm tra riêng của từng level
        isCorrect = currentLevel.checkFunc(rules);

    } catch (e) {
        console.log("Lỗi parse CSS: ", e);
    }

    if (isCorrect) {
        // XỬ LÝ KHI ĐÚNG
        messageElement.innerHTML = `<span style="color: #2ecc71"><i class="fas fa-check-circle"></i> Chính xác! Bạn làm tốt lắm.</span>`;
        confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
        document.getElementById("next-btn").classList.remove("hidden");
        document.getElementById("show-answer-btn").classList.add("hidden");
        
        // Cập nhật tiến trình full
        const progress = ((currentLevelIndex + 1) / levels.length) * 100;
        document.getElementById("progress-fill").style.width = `${progress}%`;

    } else {
        // XỬ LÝ KHI SAI
        wrongAttempts++;
        messageElement.innerHTML = `<span style="color: #e74c3c"><i class="fas fa-times-circle"></i> Chưa đúng. Hãy kiểm tra lại từ khóa nhé! (Sai: ${wrongAttempts})</span>`;
        
        // Nếu sai >= 2 lần thì hiện nút Xem Đáp Án
        if (wrongAttempts >= 2) {
            document.getElementById("show-answer-btn").classList.remove("hidden");
        }
    }
}

// --- HÀM HIỆN ĐÁP ÁN ---
function showAnswer() {
    const currentLevel = levels[currentLevelIndex];
    // Điền đáp án vào ô input
    document.getElementById("css-input").value = currentLevel.solution;
    // Chạy luôn để user thấy kết quả
    checkAnswer();
}

// --- HÀM CHUYỂN BÀI ---
function nextLevel() {
    currentLevelIndex++;
    if (currentLevelIndex < levels.length) {
        loadLevel(currentLevelIndex);
    } else {
        // Màn hình kết thúc
        document.querySelector(".container").innerHTML = `
            <div style="text-align: center; padding: 50px;">
                <h1 style="font-size: 50px;">🏆</h1>
                <h2>CHÚC MỪNG BẠN ĐÃ "PHÁ ĐẢO" THÀNH CÔNG!</h2>
                <p>Người anh em cũng có "trình" đấy B-) </p>
                <button class="run-btn" onclick="location.reload()" style="margin: 20px auto;">Chơi lại từ đầu</button>
            </div>
        `;
        confetti({ particleCount: 500, spread: 100, origin: { y: 0.6 } });
    }
}

// Khởi chạy
loadLevel(0);