const state = {
  gender: null,
  goal: null,
  training: null,
  cardio: null,
  daily: null,
};

// ativação dos botões (mantém .active e atualiza estado)
document.querySelectorAll('.opt-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const group = btn.dataset.group;
    const buttons = document.querySelectorAll(`.opt-btn[data-group="${group}"]`);
    buttons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state[group] = btn.dataset.value;
    // NÃO chama calcular aqui mais
  });
});

// não calcula no input, só atualiza valores (sem recalcular)
['age', 'height', 'weight'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => {
    // só para garantir estado sincronizado, mas opcional
    // não precisa atualizar estado aqui pois pegamos direto no calcular()
  });
});

// calcula somente no submit (clique no botão)
document.getElementById('macro-form').addEventListener('submit', e => {
  e.preventDefault();
  calcular();
});

function calcular() {
  // pegar valores do form
  const ageVal = document.getElementById('age').value;
  const heightVal = document.getElementById('height').value;
  const weightVal = document.getElementById('weight').value;

  const age = parseInt(ageVal, 10);
  const height = parseFloat(heightVal);
  const weight = parseFloat(weightVal);

  if (!state.gender || !state.goal) {
    document.getElementById('result').innerHTML = `<p>Selecione sexo e objetivo e preencha idade/altura/peso.</p>`;
    return;
  }
  if (!age || !height || !weight) {
    document.getElementById('result').innerHTML = `<p>Preencha idade, altura e peso para calcular.</p>`;
    return;
  }

  const trainingNum = state.training ? parseFloat(state.training) : 0;
  const cardioNum = state.cardio ? parseFloat(state.cardio) : 0;
  const dailyNum = state.daily ? parseFloat(state.daily) : 1.2;

  let tmb;
  if (state.gender === 'male') {
    tmb = 66.473 + (13.7516 * weight) + (5.0033 * height) - (6.755 * age);
  } else {
    tmb = 655.0955 + (9.5634 * weight) + (1.8496 * height) - (4.6756 * age);
  }

  const a_female = 0.01307037;
  const b_female = 0.06820556;

  const a_male = 0.01632827;
  const b_male = 0.01250485;

  const a = state.gender === 'male' ? a_male : a_female;
  const b = state.gender === 'male' ? b_male : b_female;

  const fatorAtividade = dailyNum + (a * trainingNum) + (b * cardioNum);

  const manutencao = tmb * fatorAtividade;
  let kcalAlvo = manutencao;
  if (state.goal === 'cut') kcalAlvo = manutencao - 500;
  else if (state.goal === 'bulk') kcalAlvo = manutencao + 500;

  const proteina = weight * 2;
  const carbo = (kcalAlvo * 0.50) / 4;
  const gordura = (kcalAlvo * 0.30) / 9;
  const agua = Math.round(weight * 45);

  const round = v => Math.round(v);
  document.getElementById('result').innerHTML = `
    <p><strong>Seu consumo diário ideal:</strong> ${round(kcalAlvo)} kcal</p>
    <p>Carboidratos: ${round(carbo)} g</p>
    <p>Proteínas: ${round(proteina)} g</p>
    <p>Gorduras: ${round(gordura)} g</p>
    <p>Água: ${agua} ml</p>
  `;
}
