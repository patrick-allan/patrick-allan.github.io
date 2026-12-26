// A lupa da abertura: três bichos, um pela foto, um pelo som e um pela dica.
// Sem o script, a página mostra a primeira foto e os três nomes.
'use strict';
const RODADAS = [
  { pergunta: 'Que bicho é este?', foto: 'onca-pintada', zoom: 2.1, x: '40%', y: '62%', alt: 'Foto de um bicho de pelo amarelo com manchas pretas',
    certo: 'Onça-pintada', nome: 'a onça-pintada', sinal: 'tem manchas em forma de rosa, com pintas dentro.', opcoes: ['Guepardo', 'Onça-pintada', 'Jaguatirica'] },
  { pergunta: 'Quem canta assim?', som: 'som/bem-te-vi.mp3', foto: 'bem-te-vi',
    certo: 'Bem-te-vi', nome: 'o bem-te-vi', sinal: 'tem barriga amarela e listra branca acima do olho.', opcoes: ['Quero-quero', 'Sabiá-laranjeira', 'Bem-te-vi'] },
  { pergunta: 'Quem sou eu?', dica: 'Sou o maior roedor do mundo.', foto: 'capivara',
    certo: 'Capivara', nome: 'a capivara', sinal: 'é grande, quase sem rabo e de focinho quadrado.', opcoes: ['Capivara', 'Anta', 'Cutia'] },
];
const $ = (id) => document.getElementById(id);
const tocador = new Audio();
let tocando = null;
function tocar(src, botao) {
  if (tocando) tocando.classList.remove('tocando');
  if (tocando === botao && !tocador.paused) { tocador.pause(); tocando = null; return; }
  tocador.src = src; tocando = botao; botao.classList.add('tocando');
  tocador.play().catch(() => botao.classList.remove('tocando'));
}
tocador.addEventListener('ended', () => { if (tocando) tocando.classList.remove('tocando'); tocando = null; });
document.querySelectorAll('[data-som]').forEach((b) => b.addEventListener('click', () => tocar(b.dataset.som, b)));

const jogo = $('jogo');
if (jogo) {
  let vez = 0, acertos = 0;
  const botao = (texto, classe, aoTocar) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = `botao ${classe}`; b.textContent = texto; b.addEventListener('click', aoTocar);
    return b;
  };
  const foto = (r, zoom) => {
    const i = document.createElement('img');
    i.src = `img/lupa-${r.foto}.webp`; i.width = 640; i.height = 640; i.alt = zoom ? r.alt : r.certo;
    if (zoom) i.style.cssText = `--zoom:${r.zoom};--x:${r.x};--y:${r.y}`;
    return i;
  };
  const mostrar = () => {
    const r = RODADAS[vez], vidro = $('vidro');
    $('pergunta').textContent = r.pergunta;
    $('resposta').textContent = '';
    if (r.som) {
      const b = botao('Ouvir', 'ouvir', () => tocar(r.som, b));
      vidro.replaceChildren(b);
    } else if (r.dica) {
      const p = document.createElement('p'); p.textContent = r.dica; vidro.replaceChildren(p);
    } else vidro.replaceChildren(foto(r, true));
    $('opcoes').replaceChildren(...r.opcoes.map((o) => botao(o, '', (e) => responder(o, e.currentTarget))));
  };
  const responder = (escolha, b) => {
    const r = RODADAS[vez], certo = escolha === r.certo;
    if (certo) acertos++;
    if (r.som) { tocador.pause(); tocando = null; }
    if (r.som || r.dica) $('vidro').replaceChildren(foto(r, false));
    else { const i = $('vidro').firstElementChild; i.style.setProperty('--zoom', 1); i.alt = r.certo; }
    $('opcoes').querySelectorAll('button').forEach((o) => {
      o.disabled = true;
      if (o.textContent === r.certo) o.classList.add('certo');
      else if (o === b) o.classList.add('errado');
    });
    const fim = vez === RODADAS.length - 1;
    const segue = botao(fim ? 'Jogar de novo' : 'Próximo bicho', 'segue', () => { vez = fim ? 0 : vez + 1; if (fim) acertos = 0; mostrar(); $('opcoes').querySelector('button').focus({ preventScroll: true }); });
    const nome = r.nome.replace(/^./, (l) => l.toUpperCase());
    $('resposta').replaceChildren(`${certo ? 'Isso!' : 'Quase!'} ${nome} ${r.sinal}`, ...(fim ? [` Você acertou ${acertos} de 3.`] : []), ' ', segue);
  };
  mostrar();
}
