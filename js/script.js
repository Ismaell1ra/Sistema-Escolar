const homeSection = document.getElementById('home');
const formsSection = document.getElementById('formularios');
const cardsSection = document.getElementById('mostraCards');
const cardsGrid = document.getElementById('cards-grid');
const messageBanner = document.getElementById('message');
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('main-nav');

const formPanels = {
    alunos: document.getElementById('form-alunos'),
    professores: document.getElementById('form-professores'),
    cursos: document.getElementById('form-cursos')
};

const records = {
    alunos: [],
    professores: [],
    cursos: []
};

let currentQuery = 'geral';

const formFields = {
    alunos: {
        nome: document.getElementById('inputName'),
        idade: document.getElementById('tinputAge'),
        email: document.getElementById('inputEmail'),
        telefone: document.getElementById('tinputPhone'),
        periodo: document.getElementById('selectPeriodo')
    },
    professores: {
        nome: document.getElementById('inputNameProfessor'),
        email: document.getElementById('inputEmailProfessor'),
        telefone: document.getElementById('inputPhoneProfessor')
    },
    cursos: {
        nome: document.getElementById('inputCurso'),
        email: document.getElementById('inputEmailCurso'),
        telefone: document.getElementById('tinputPhoneCurso'),
        periodos: Array.from(document.querySelectorAll('input[name="periodoCurso"]')),
        descricao: document.getElementById('textareaDescricao')
    }
};

function createId() {
    return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

class Aluno {
    constructor(id, nome, idade, email, telefone, periodo) {
        this.id = id;
        this.nome = nome;
        this.idade = idade;
        this.email = email;
        this.telefone = telefone;
        this.periodo = periodo;
    }

    card(deleteable = true) {
        return `
            <article class="card">
                <p><strong>Aluno:</strong> ${this.nome}</p>
                <p><strong>Idade:</strong> ${this.idade}</p>
                <p><strong>E-mail:</strong> ${this.email}</p>
                <p><strong>Telefone:</strong> ${this.telefone}</p>
                <p><strong>Período:</strong> ${this.periodo}</p>
                ${deleteable ? `<button type="button" class="btn btn-danger" data-action="delete-card" data-type="alunos" data-index="${this.id}">Excluir</button>` : ''}
            </article>
        `;
    }
}

class Professor {
    constructor(id, nome, email, telefone) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
    }

    card(deleteable = true) {
        return `
            <article class="card">
                <p><strong>Professor:</strong> ${this.nome}</p>
                <p><strong>E-mail:</strong> ${this.email}</p>
                <p><strong>Telefone:</strong> ${this.telefone}</p>
                ${deleteable ? `<button type="button" class="btn btn-danger" data-action="delete-card" data-type="professores" data-index="${this.id}">Excluir</button>` : ''}
            </article>
        `;
    }
}

class Curso {
    constructor(id, nome, email, telefone, periodos, descricao) {
        this.id = id;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.periodos = periodos;
        this.descricao = descricao;
    }

    card(deleteable = true) {
        return `
            <article class="card">
                <p><strong>Curso:</strong> ${this.nome}</p>
                <p><strong>Coordenador:</strong> ${this.email}</p>
                <p><strong>Telefone:</strong> ${this.telefone}</p>
                <p><strong>Períodos:</strong> ${this.periodos.join(', ')}</p>
                <p><strong>Descrição:</strong> ${this.descricao}</p>
                ${deleteable ? `<button type="button" class="btn btn-danger" data-action="delete-card" data-type="cursos" data-index="${this.id}">Excluir</button>` : ''}
            </article>
        `;
    }
}

function init() {
    menuToggle.addEventListener('click', toggleMenu);
    document.body.addEventListener('click', handleGlobalClick);

    Object.values(formPanels).forEach((form) => {
        form.addEventListener('submit', handleFormSubmit);
    });

    showSection('home');
    setActiveForm('alunos');
}

function closeAllDropdowns() {
    document.querySelectorAll('.dropdown.open').forEach((dropdown) => {
        dropdown.classList.remove('open');
        const toggleButton = dropdown.querySelector('[data-action="toggle-dropdown"]');
        toggleButton?.setAttribute('aria-expanded', 'false');
    });
}

function toggleMenu() {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    nav.classList.toggle('open');
}

function handleGlobalClick(event) {
    const button = event.target.closest('[data-action]');
    const isDropdownArea = Boolean(event.target.closest('.dropdown'));

    if (!isDropdownArea) {
        closeAllDropdowns();
    }

    if (!button) return;

    const action = button.dataset.action;
    if (action === 'show-view') {
        showSection(button.dataset.view);
        closeAllDropdowns();
        return;
    }

    if (action === 'show-form') {
        showSection('formularios');
        setActiveForm(button.dataset.form);
        closeAllDropdowns();
        return;
    }

    if (action === 'show-cards') {
        showSection('mostraCards');
        renderQuery(button.dataset.query);
        closeAllDropdowns();
        return;
    }

    if (action === 'toggle-dropdown') {
        const dropdown = button.closest('.dropdown');
        dropdown?.classList.toggle('open');
        const expanded = dropdown?.classList.contains('open');
        button.setAttribute('aria-expanded', String(expanded));
        return;
    }

    if (action === 'delete-card') {
        deleteCard(button.dataset.type, button.dataset.index);
    }
}

function showSection(sectionId) {
    homeSection.classList.toggle('hidden', sectionId !== 'home');
    formsSection.classList.toggle('hidden', sectionId !== 'formularios');
    cardsSection.classList.toggle('hidden', sectionId !== 'mostraCards');
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
}

function setActiveForm(formName) {
    Object.keys(formPanels).forEach((key) => {
        formPanels[key].classList.toggle('hidden', key !== formName);
    });

    document.querySelectorAll('.tab-button').forEach((button) => {
        button.classList.toggle('active', button.dataset.form === formName);
    });
}

function handleFormSubmit(event) {
    event.preventDefault();
    const formType = event.currentTarget.dataset.type;
    cadastrar(formType);
    event.currentTarget.reset();
}

function cadastrar(type) {
    const fields = formFields[type];

    if (type === 'alunos') {
        if (!validateAluno(fields)) return;

        records.alunos.push(
            new Aluno(
                createId(),
                fields.nome.value.trim(),
                fields.idade.value.trim(),
                fields.email.value.trim(),
                fields.telefone.value.trim(),
                translatePeriodo(fields.periodo.value)
            )
        );
        showMessage('Aluno cadastrado com sucesso.', 'success');
    }

    if (type === 'professores') {
        if (!validateProfessor(fields)) return;

        records.professores.push(
            new Professor(
                createId(),
                fields.nome.value.trim(),
                fields.email.value.trim(),
                fields.telefone.value.trim()
            )
        );
        showMessage('Professor cadastrado com sucesso.', 'success');
    }

    if (type === 'cursos') {
        if (!validateCurso(fields)) return;

        records.cursos.push(
            new Curso(
                createId(),
                fields.nome.value.trim(),
                fields.email.value.trim(),
                fields.telefone.value.trim(),
                fields.periodos.filter((checkbox) => checkbox.checked).map((checkbox) => translatePeriodo(checkbox.value)),
                fields.descricao.value.trim() || 'Sem descrição'
            )
        );
        showMessage('Curso cadastrado com sucesso.', 'success');
    }
}

function validateAluno(fields) {
    if (!fields.nome.value.trim() || !fields.idade.value.trim() || !fields.email.value.trim() || !fields.telefone.value.trim()) {
        showMessage('Preencha todos os campos do cadastro de aluno.', 'error');
        return false;
    }

    if (Number(fields.idade.value) < 1) {
        showMessage('Informe uma idade válida maior que zero.', 'error');
        return false;
    }

    return true;
}

function validateProfessor(fields) {
    if (!fields.nome.value.trim() || !fields.email.value.trim() || !fields.telefone.value.trim()) {
        showMessage('Preencha todos os campos do cadastro de professor.', 'error');
        return false;
    }
    return true;
}

function validateCurso(fields) {
    const periodosSelecionados = fields.periodos.some((checkbox) => checkbox.checked);
    if (!fields.nome.value.trim() || !fields.email.value.trim() || !fields.telefone.value.trim() || !periodosSelecionados) {
        showMessage('Preencha todos os campos do cadastro de curso e selecione pelo menos um período.', 'error');
        return false;
    }
    return true;
}

function translatePeriodo(value) {
    return value === 'm' ? 'Manhã' : value === 't' ? 'Tarde' : 'Noite';
}

function renderQuery(query) {
    currentQuery = query;
    switch (query) {
        case 'alunos':
            renderRecords(records.alunos, true);
            break;
        case 'professores':
            renderRecords(records.professores, true);
            break;
        case 'cursos':
            renderRecords(records.cursos, true);
            break;
        case 'maiores':
            renderRecords(records.alunos.filter((item) => Number(item.idade) >= 18), false);
            break;
        case 'menores':
            renderRecords(records.alunos.filter((item) => Number(item.idade) < 18), false);
            break;
        case 'geral':
            renderMixedRecords([...records.alunos, ...records.professores, ...records.cursos]);
            break;
        case 'todos-professores':
            renderRecords(records.professores, true);
            break;
        case 'todos-alunos':
            renderRecords(records.alunos, true);
            break;
        default:
            cardsGrid.innerHTML = '<p>Nenhum registro disponível.</p>';
    }
}

function renderRecords(items, deleteable) {
    if (!items.length) {
        cardsGrid.innerHTML = '<p>Nenhum registro disponível.</p>';
        return;
    }
    cardsGrid.innerHTML = items.map((item) => item.card(deleteable)).join('');
}

function renderMixedRecords(items) {
    if (!items.length) {
        cardsGrid.innerHTML = '<p>Nenhum registro disponível.</p>';
        return;
    }
    cardsGrid.innerHTML = items.map((item) => item.card(true)).join('');
}

function deleteCard(type, id) {
    const list = records[type];
    if (!list) return;
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return;
    list.splice(index, 1);
    renderQuery(currentQuery);
    showMessage('Registro removido com sucesso.', 'success');
}

function showMessage(text, status = 'success') {
    messageBanner.textContent = text;
    messageBanner.className = `message ${status}`;
    messageBanner.classList.remove('hidden');
    clearTimeout(window.messageTimeout);
    window.messageTimeout = setTimeout(() => messageBanner.classList.add('hidden'), 3200);
}

init();
