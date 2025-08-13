const display = document.getElementById('display');

function appendToDisplay(input) {
    if (display.innerText === '0' && input !== '.') {
        display.innerText = input;
    } else {
        display.innerText += input;
    }
}

function clearDisplay() {
    display.innerText = '0';
}

function calculateResult() {
    try {
        // eval() はセキュリティリスクがあるため、実際のアプリケーションでは使用を避けるべきです。
        // ここではデモ目的でシンプルにするために使用しています。
        display.innerText = eval(display.innerText.replace(/[^-()\d/*+.]/g, ''));
    } catch {
        display.innerText = 'Error';
    }
}
