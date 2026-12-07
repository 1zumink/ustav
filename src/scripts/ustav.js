const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

// Мобильное меню
const toggle = document.querySelector('[aria-controls="nav-links"]')
const links = document.getElementById('nav-links')

if (toggle && links) {
    const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open))
        toggle.textContent = open ? 'Закрыть' : 'Меню'
        links.classList.toggle('is-open', open)
    }
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'))
    links.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false)
    })
    addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setOpen(false)
    })
}

// Появление карточек и строк при прокрутке
const revealTargets = document.querySelectorAll('.card, .M_ArticleCard, .rubrics__list li, .M_RubricRow, .dictionary details, .M_DictionaryEntry, .quiz, .M_QuizCard, .tile')

if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return
                entry.target.classList.add('is-in')
                observer.unobserve(entry.target)
            })
        },
        { rootMargin: '0px 0px -10% 0px' }
    )
    revealTargets.forEach((el, i) => {
        el.setAttribute('data-reveal', '')
        el.style.transitionDelay = `${(i % 3) * 80}ms`
        observer.observe(el)
    })
}

// Вордмарк «Уставъ» растягивается ровно на ширину колонки при любом шрифте
const wordmarks = document.querySelectorAll('.hero__wordmark, .A_HeroWordmark, .footer__wordmark, .A_FooterWordmark')

function fitWordmarks() {
    wordmarks.forEach((el) => {
        el.style.fontSize = '100px'
        const style = getComputedStyle(el)
        const available = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
        const range = document.createRange()
        range.selectNodeContents(el)
        const textWidth = range.getBoundingClientRect().width
        if (textWidth) el.style.fontSize = `${Math.floor((100 * available) / textWidth)}px`
    })
}

if (wordmarks.length) {
    fitWordmarks()
    document.fonts?.ready.then(fitWordmarks)
    addEventListener('resize', fitWordmarks)
}

// Фильтр по рубрикам (статьи и словарь): повторный клик снимает фильтр,
// рубрику можно передать ссылкой: articles.html?rubric=svyaz
document.querySelectorAll('[data-filters]').forEach((group) => {
    const list = document.getElementById(group.dataset.filters)
    const buttons = [...group.querySelectorAll('[data-filter]')]
    const items = [...list.querySelectorAll('[data-rubric]')]
    const empty = list.parentElement.querySelector('[data-empty]')

    const apply = (rubric) => {
        buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === rubric)))
        items.forEach((item) => {
            item.hidden = rubric !== '' && !item.dataset.rubric.split(' ').includes(rubric)
        })
        if (empty) empty.hidden = items.some((item) => !item.hidden)
    }

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const active = button.getAttribute('aria-pressed') !== 'true'
            const rubric = active ? button.dataset.filter : ''
            apply(rubric)
            const url = new URL(location.href)
            if (rubric) url.searchParams.set('rubric', rubric)
            else url.searchParams.delete('rubric')
            history.replaceState(null, '', url)
        })
    })

    const fromUrl = new URLSearchParams(location.search).get('rubric')
    if (fromUrl && buttons.some((button) => button.dataset.filter === fromUrl)) apply(fromUrl)
})

// Оглавление статьи: подсветка раздела, который сейчас читают
const tocLinks = [...document.querySelectorAll('.article__aside ol a')]

if (tocLinks.length && 'IntersectionObserver' in window) {
    const sections = tocLinks.map((link) => document.querySelector(link.getAttribute('href')))
    const tocObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return
                const index = sections.indexOf(entry.target)
                tocLinks.forEach((link, i) => link.setAttribute('aria-current', String(i === index)))
            })
        },
        { rootMargin: '-30% 0px -60% 0px' }
    )
    sections.forEach((section) => section && tocObserver.observe(section))
}

// Копирование запроса для нейросети
document.querySelectorAll('[data-copy]').forEach((button) => {
    const label = button.textContent
    button.addEventListener('click', async () => {
        const text = button.closest('.prompt').querySelector('.prompt__text').textContent.replace(/\u00a0/g, ' ').trim()
        try {
            await navigator.clipboard.writeText(text)
            button.textContent = 'Скопировано'
        } catch {
            button.textContent = 'Выделите текст и скопируйте'
        }
        setTimeout(() => (button.textContent = label), 2000)
    })
})

// Квиз: по одному вопросу, подсветка ответа с пояснением, в конце уровень
const quiz = document.querySelector('[data-quiz]')

if (quiz) {
    const questions = [...quiz.querySelectorAll('.question')]
    const step = quiz.querySelector('[data-quiz-step]')
    const bar = quiz.querySelector('[data-quiz-bar]')
    const next = quiz.querySelector('[data-quiz-next]')
    const result = quiz.querySelector('[data-quiz-result]')
    const progress = quiz.querySelector('.test__progress')
    const levels = [...quiz.querySelectorAll('[data-quiz-levels] li')]
        .map((item) => ({ min: Number(item.dataset.min), title: item.dataset.title, text: item.textContent.trim() }))
        .sort((a, b) => b.min - a.min)
    let current = 0
    let score = 0

    const show = (index) => {
        current = index
        questions.forEach((question, i) => (question.hidden = i !== index))
        step.textContent = index + 1
        bar.style.width = `${((index + 1) / questions.length) * 100}%`
        next.hidden = true
        next.textContent = index === questions.length - 1 ? 'Узнать результат' : 'Дальше'
    }

    const reset = () => {
        score = 0
        questions.forEach((question) => {
            question.querySelectorAll('.option').forEach((option) => {
                option.disabled = false
                option.classList.remove('is-correct', 'is-wrong')
            })
            question.querySelector('.question__verdict')?.remove()
            question.querySelector('.question__note').hidden = true
        })
        result.hidden = true
        progress.hidden = false
        show(0)
    }

    questions.forEach((question) => {
        const options = [...question.querySelectorAll('.option')]
        const note = question.querySelector('.question__note')
        options.forEach((option) => {
            option.addEventListener('click', () => {
                const right = option.hasAttribute('data-correct')
                if (right) score++
                options.forEach((other) => {
                    other.disabled = true
                    if (other.hasAttribute('data-correct')) other.classList.add('is-correct')
                })
                if (!right) option.classList.add('is-wrong')
                const verdict = document.createElement('strong')
                verdict.className = 'question__verdict'
                verdict.textContent = right ? 'Верно! ' : 'Не совсем. '
                note.prepend(verdict)
                note.hidden = false
                next.hidden = false
                next.focus()
            })
        })
    })

    next.addEventListener('click', () => {
        if (current < questions.length - 1) {
            show(current + 1)
            questions[current].querySelector('.question__title').focus()
            return
        }
        const level = levels.find((item) => score >= item.min) ?? levels[levels.length - 1]
        questions[current].hidden = true
        next.hidden = true
        progress.hidden = true
        quiz.querySelector('[data-quiz-score]').textContent = score
        quiz.querySelector('[data-quiz-level]').textContent = level.title
        quiz.querySelector('[data-quiz-text]').textContent = level.text
        result.hidden = false
        quiz.querySelector('[data-quiz-level]').focus()
    })

    quiz.querySelector('[data-quiz-restart]').addEventListener('click', () => {
        reset()
        questions[0].querySelector('.question__title').focus()
    })

    reset()
}
