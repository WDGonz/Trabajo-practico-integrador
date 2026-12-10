const navigation = document.querySelector('.nav')
const toggle = navigation.querySelector('.menu-toggle')

function setMenu(open) {
    navigation.classList.toggle('is-open', open)
    toggle.setAttribute('aria-expanded', String(open))
}

navigation.classList.add('interactive')
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'))
navigation.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false)
        toggle.focus()
    }
})
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false))
