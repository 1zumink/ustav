const copyStatus = document.querySelector('[data-copy-status]')
const copyHint = document.querySelector('.A_GuideHint')
const copyButtons = document.querySelectorAll('[data-copy-class]')

if (navigator.clipboard?.writeText) {
    copyButtons.forEach((button) => {
        button.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(button.dataset.copyClass)
                copyStatus.textContent = `Скопировано: ${button.dataset.copyClass}`
            } catch {
                copyStatus.textContent = 'Копирование недоступно. Название класса указано под кнопкой.'
            }
        })
    })
} else {
    copyHint.hidden = true
    copyButtons.forEach((button) => button.removeAttribute('aria-label'))
}

const form = document.querySelector('[data-demo-form]')
const formStatus = document.querySelector('[data-form-status]')

form.addEventListener('submit', (event) => {
    event.preventDefault()
    formStatus.textContent = 'Поля заполнены. Демонстрация завершена.'
})

form.querySelector('[type=submit]').disabled = false
