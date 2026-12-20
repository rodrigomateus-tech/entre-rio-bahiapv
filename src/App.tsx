import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Music2,
  X,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { COVER_IMAGE, chapters, photographs, playlists } from "./data/story";
import {
  photoIndex,
  RELATIONSHIP_START,
  REUNION_DATE,
  timeParts,
} from "./lib/relationship";

function ChapterLabel({ number, title }: { number: string; title: string }) {
  return (
    <p className="chapter-label">
      <span>{number}</span>
      <span className="chapter-rule" />
      {title}
    </p>
  );
}

const TIME_UNITS = ["Dias", "Horas", "Minutos", "Segundos"] as const;

export function App() {
  const [now, setNow] = useState<number>(() => Date.now());
  const [mode, setMode] = useState<"together" | "reunion">("together");
  const [activePhoto, setActivePhoto] = useState(0);
  const [player, setPlayer] = useState<number | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [secret, setSecret] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentChapter, setCurrentChapter] = useState("");
  const [ready, setReady] = useState(false);

  const heartClicks = useRef(0);
  const touchStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const heartButton = useRef<HTMLButtonElement>(null);
  const photoButton = useRef<HTMLButtonElement>(null);

  const photo = photographs[activePhoto] ?? photographs[0]!;
  const changePhoto = (delta: number) =>
    setActivePhoto((index) => photoIndex(index, delta, photographs.length));

  useEffect(() => {
    setReady(true);
    const tick = () => setNow(Date.now());
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || typeof IntersectionObserver === "undefined") {
      elements.forEach((el) => el.classList.add("revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      const section = chapters
        .filter(
          ([id]) =>
            (document.getElementById(id)?.getBoundingClientRect().top ??
              Infinity) <
            window.innerHeight * 0.45,
        )
        .at(-1);
      setCurrentChapter(section?.[0] ?? "");
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(update);
      observer.observe(document.body);
    }

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        changePhoto(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        changePhoto(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox]);

  const reunionCompleted =
    mode === "reunion" &&
    REUNION_DATE !== null &&
    now >= Date.parse(REUNION_DATE);
  const reunionPending = mode === "reunion" && REUNION_DATE === null;
  const values = timeParts(
    now,
    mode === "reunion"
      ? (REUNION_DATE ?? RELATIONSHIP_START)
      : RELATIONSHIP_START,
    mode === "reunion",
  );

  function openSecret() {
    heartClicks.current = 0;
    setSecret(true);
  }

  return (
    <div className={`editorial ${ready ? "motion-ready" : ""}`}>
      <a className="editorial-skip" href="#razao">
        Pular para o conteúdo
      </a>

      <div className="reading-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <header className="masthead">
        <a href="#capa" className="wordmark">
          M <span>&amp;</span> T
          <span className="wordmark-caption">UMA HISTÓRIA NOSSA</span>
        </a>
        <nav aria-label="Capítulos da nossa história">
          {chapters.map(([id, title]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={currentChapter === id ? "location" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
        <span className="masthead-date">DESDE 15.09.2025</span>
      </header>

      <main>
        <section className="cover" id="capa" aria-labelledby="cover-title">
          <div className="cover-copy">
            <p className="eyebrow">
              <span className="tiny-dot" /> RIO DE JANEIRO · BAHIA
            </p>
            <h1 id="cover-title">
              Entre o Rio
              <br />
              <span className="title-bottom">
                e a <em>Bahia.</em>
                <button
                  ref={heartButton}
                  type="button"
                  className="title-heart"
                  aria-label="Coração secreto do título"
                  onClick={() => {
                    if (++heartClicks.current >= 3) openSecret();
                  }}
                >
                  <Heart strokeWidth={1.3} />
                </button>
              </span>
            </h1>
            <p className="cover-subtitle">
              Dois lugares. Uma história.
              <br />E um amor que não cabe na distância.
            </p>
            <a className="reading-link" href="#razao">
              UM CANTINHO SÓ NOSSO <ArrowDown size={16} />
            </a>
            <div className="cover-inscription">
              <span>Para Taynara,</span>
              <span>com todo o meu amor.</span>
              <span className="hand-signature">Mateus</span>
            </div>
          </div>

          <figure className="cover-figure">
            <div className="cover-photo">
              <img
                src={COVER_IMAGE}
                alt="Uma paisagem para guardar entre o Rio e a Bahia"
                width="1920"
                height="1280"
                fetchPriority="high"
              />
              <span className="photo-edition">
                VOL. 01
                <br />
                NÓS DOIS
              </span>
            </div>
            <figcaption>
              <span>ONDE A SAUDADE ENCONTRA O MAR</span>
              <span>22°54′S · 12°58′S</span>
            </figcaption>
            <span className="photo-handwriting">
              a distância é só um detalhe.
            </span>
          </figure>

          <div className="cover-bottom">
            <span>UMA PEQUENA SURPRESA, FEITA PARA VOCÊ</span>
            <a href="#razao">
              ROLE DEVAGAR <ArrowDown size={13} />
            </a>
            <span>01 / 07</span>
          </div>
        </section>

        <section
          className="reason-section chapter"
          id="razao"
          aria-labelledby="reason-title"
        >
          <div data-reveal="fade">
            <ChapterLabel number="01" title="A razão" />
            <h2 id="reason-title" className="sr-only">
              A razão deste cantinho
            </h2>
            <div className="quote-frame">
              <span className="quote-mark" aria-hidden="true">
                “
              </span>
              <blockquote>
                Faz poucos dias que você foi pra Bahia, mas parece uma
                eternidade e a saudade já está <em>do tamanho do mundo.</em>
              </blockquote>
              <div className="quote-foot">
                <span className="small-rule" />
                <Heart size={16} strokeWidth={1} />
                <span className="small-rule" />
              </div>
              <p>
                Eu precisava fazer algo especial para te mostrar o quanto eu te
                amo e o quanto estou pensando em você a cada segundo.
              </p>
              <p>Então, eu construí esse cantinho só nosso. Espero que goste.</p>
            </div>
          </div>
        </section>

        <section
          className="time-section chapter"
          id="contador"
          aria-labelledby="time-title"
        >
          <div className="section-heading" data-reveal>
            <ChapterLabel number="02" title="O tempo" />
            <h2 id="time-title">
              Cada segundo,
              <br />
              <em>mais nós.</em>
            </h2>
            <p>O tempo passa. O que sinto por você, só cresce.</p>
          </div>

          <div className="time-content" data-reveal>
            <div
              className="time-switch"
              role="group"
              aria-label="Escolher contador"
            >
              <button
                type="button"
                aria-pressed={mode === "together"}
                onClick={() => setMode("together")}
              >
                Tempo juntos
              </button>
              <button
                type="button"
                aria-pressed={mode === "reunion"}
                onClick={() => setMode("reunion")}
              >
                {REUNION_DATE
                  ? "Nosso reencontro"
                  : "Contagem para o reencontro"}
              </button>
            </div>

            {reunionCompleted ? (
              <div className="reunion-pending">
                <Heart size={25} strokeWidth={1} />
                <p>Nosso abraço já aconteceu.</p>
                <span>Ela voltou. E o Rio ficou mais bonito.</span>
                <p className="counter-date">
                  15 DE NOVEMBRO DE 2025 · POR VOLTA DAS 12H45
                </p>
              </div>
            ) : reunionPending ? (
              <div className="reunion-pending">
                <Heart size={25} strokeWidth={1} />
                <p>Nosso próximo abraço ainda não tem data.</p>
                <span>Mas já tem todo o meu amor.</span>
              </div>
            ) : (
              <>
                <p className="counter-date">
                  {mode === "together"
                    ? "NOSSA HISTÓRIA COMEÇOU EM 15 DE SETEMBRO DE 2025"
                    : "CADA VEZ MAIS PERTO DO NOSSO ABRAÇO"}
                </p>
                <div
                  className="time-grid"
                  role="timer"
                  aria-label={
                    mode === "together"
                      ? "Tempo de namoro desde 15 de setembro de 2025"
                      : "Contagem para o reencontro"
                  }
                >
                  {TIME_UNITS.map((label, index) => (
                    <div key={label}>
                      <span className="time-number">{values[index]}</span>
                      <span className="time-unit">{label}</span>
                    </div>
                  ))}
                </div>
                <p className="time-note">
                  E eu escolheria você em cada um deles.
                </p>
              </>
            )}
          </div>
        </section>

        <section
          className="playlist-section chapter"
          id="playlists"
          aria-labelledby="playlist-title"
        >
          <div className="section-heading centered" data-reveal>
            <ChapterLabel number="03" title="Trilha sonora" />
            <h2 id="playlist-title">
              Tem coisas que só
              <br />
              <em>a música diz.</em>
            </h2>
            <p>Duas playlists. Mil maneiras de dizer que te amo.</p>
          </div>

          <div className="playlist-grid">
            {playlists.map((list, index) => (
              <article
                className="playlist"
                key={list.id}
                data-reveal
                style={{ transitionDelay: `${index * 90}ms` }}
              >
                <div className="playlist-art">
                  <img
                    src={list.cover}
                    alt={`Capa de ${list.title}`}
                    width="600"
                    height="900"
                    loading="lazy"
                  />
                  <span className="playlist-side">LADO {list.side}</span>
                </div>

                <div className="playlist-info">
                  <span className="eyebrow">PLAYLIST 0{index + 1}</span>
                  <h3>{list.title}</h3>
                  <div className="playlist-actions">
                    <a
                      href={`https://open.spotify.com/playlist/${list.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Music2 size={16} /> Ouvir no Spotify{" "}
                      <ArrowUpRight size={14} />
                      <span className="sr-only">(abre em nova aba)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setPlayer(player === index ? null : index)
                      }
                      aria-expanded={player === index}
                      aria-controls={`player-${index}`}
                    >
                      {player === index ? "Fechar prévia" : "Ouvir uma prévia"}{" "}
                      <span aria-hidden="true">
                        {player === index ? "−" : "+"}
                      </span>
                    </button>
                  </div>
                </div>

                <div
                  className={`player-drawer ${player === index ? "open" : ""}`}
                  id={`player-${index}`}
                >
                  {player === index && (
                    <iframe
                      title={`Prévia de ${list.title}`}
                      src={`https://open.spotify.com/embed/playlist/${list.id}?utm_source=generator&theme=0`}
                      width="100%"
                      height="352"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                    />
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          className="album-section chapter"
          id="album"
          aria-labelledby="album-title"
        >
          <div className="section-heading" data-reveal>
            <ChapterLabel number="04" title="Álbum" />
            <h2 id="album-title">
              Um instante.
              <br />
              <em>Pra sempre.</em>
            </h2>
            <p>
              As memórias que eu guardo
              <br />
              do lado de dentro.
            </p>
            <div className="album-count" aria-live="polite">
              {String(activePhoto + 1).padStart(2, "0")}{" "}
              <span>/ {String(photographs.length).padStart(2, "0")}</span>
            </div>
            <p className="album-caption">“{photo.caption}”</p>
            <div className="album-controls">
              <button
                type="button"
                aria-label="Foto anterior"
                onClick={() => changePhoto(-1)}
              >
                <ArrowLeft size={19} />
              </button>
              <button
                type="button"
                aria-label="Próxima foto"
                onClick={() => changePhoto(1)}
              >
                <ArrowRight size={19} />
              </button>
            </div>
            <span className="album-hint">USE AS SETAS OU DESLIZE A FOTO</span>
          </div>

          <div className="album-visual" id="carousel" data-reveal>
            <button
              ref={photoButton}
              id="slider"
              type="button"
              className="album-photo"
              aria-label="Ampliar foto"
              onClick={() => {
                if (swiped.current) {
                  swiped.current = false;
                  return;
                }
                setLightbox(true);
              }}
              onTouchStart={(event) => {
                swiped.current = false;
                touchStart.current = event.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                const end = event.changedTouches[0]?.clientX;
                if (
                  touchStart.current !== null &&
                  end !== undefined &&
                  Math.abs(end - touchStart.current) > 40
                ) {
                  swiped.current = true;
                  changePhoto(end < touchStart.current ? 1 : -1);
                }
                touchStart.current = null;
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                width="900"
                height="1100"
                loading="lazy"
              />
              <span>
                Mateus &amp; Taynara <ArrowUpRight size={16} />
              </span>
            </button>

            <div
              className="album-thumbnails"
              role="group"
              aria-label="Escolher uma memória"
            >
              {photographs.map((item, index) => (
                <button
                  type="button"
                  key={item.src}
                  aria-label={`Ver foto ${index + 1} de ${photographs.length}`}
                  aria-pressed={activePhoto === index}
                  onClick={() => setActivePhoto(index)}
                >
                  <img
                    src={item.src}
                    alt=""
                    width="90"
                    height="110"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section
          className="connection-section chapter"
          id="conexao"
          aria-labelledby="connection-title"
        >
          <div data-reveal>
            <ChapterLabel number="05" title="Nossa conexão" />
            <h2 id="connection-title">
              O mesmo céu.
              <br />
              <em>O mesmo amor.</em>
            </h2>
            <div className="connection-diagram">
              <div>
                <span className="connection-initials">RJ</span>
                <strong>Mateus</strong>
                <span>Rio de Janeiro</span>
              </div>
              <div className="connection-arc">
                <svg viewBox="0 0 400 150" fill="none" aria-hidden="true">
                  <path
                    d="M10 130 Q200 -65 390 130"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                  />
                  <path
                    className="traced-arc"
                    d="M10 130 Q200 -65 390 130"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    pathLength="1"
                  />
                </svg>
                <Heart className="connection-heart" size={23} strokeWidth={1} />
                <span>A DISTÂNCIA NÃO MUDA NADA</span>
              </div>
              <div>
                <span className="connection-initials">BA</span>
                <strong>Taynara</strong>
                <span>Bahia</span>
              </div>
            </div>
            <p>Entre uma cidade e outra, existe tudo o que somos.</p>
          </div>
        </section>

        <section
          className="note-section chapter"
          id="bilhete"
          aria-labelledby="note-title"
        >
          <div className="section-heading centered" data-reveal>
            <ChapterLabel number="06" title="Um bilhete" />
            <h2 id="note-title">
              Uma coisa pequena.
              <br />
              <em>Um sentimento imenso.</em>
            </h2>
          </div>

          <div
            className={`envelope-stage ${noteOpen ? "is-open" : ""}`}
            data-reveal
          >
            <div
              className="note-paper"
              id="messageContent"
              aria-hidden={!noteOpen}
            >
              <span className="eyebrow">PARA LEMBRAR SEMPRE</span>
              <p>
                “Mesmo longe, você é o meu lar.
                <br />
                Te espero com o mesmo amor de sempre.”
              </p>
              <span className="hand-signature">Com amor, Mateus</span>
            </div>

            <button
              type="button"
              className="envelope"
              onClick={() => setNoteOpen(!noteOpen)}
              aria-expanded={noteOpen}
              aria-controls="messageContent"
              aria-label={noteOpen ? "Guardar bilhete" : "Abrir bilhete"}
            >
              <span className="envelope-flap" />
              <span className="envelope-seal">
                <Heart size={21} strokeWidth={1.2} />
              </span>
              <span className="envelope-address">Para Taynara</span>
            </button>

            <p className="envelope-instruction">
              {noteOpen
                ? "TOQUE NO SELO PARA GUARDAR"
                : "TOQUE NO SELO. É PARA VOCÊ."}
            </p>
          </div>
        </section>

        <section
          className="letter-section chapter"
          id="carta"
          aria-labelledby="letter-title"
        >
          <div data-reveal>
            <ChapterLabel number="07" title="Para guardar" />
            <article className="letter-paper">
              <header className="letter-header">
                <div>
                  <p>
                    <span>DE</span> Mateus
                  </p>
                  <p>
                    <span>PARA</span> Taynara, a mulher da minha vida
                  </p>
                </div>
                <div className="letter-stamp">
                  RJ
                  <br />
                  <Heart size={17} strokeWidth={1} />
                  <br />
                  BA
                </div>
              </header>
              <h2 id="letter-title">Meu amor,</h2>
              <div className="letter-body">
                <p>
                  Se você chegou até aqui, espero que tenha gostado dessa
                  pequena surpresa. Eu sei que não é o mesmo que estar aí com
                  você, te abraçando e te dando carinho, mas foi a forma que
                  encontrei de te mandar um “oi” especial.
                </p>
                <p>
                  Escrever aqui é só um lembrete de tudo que eu sinto. Cada dia
                  longe só aumenta a certeza do quanto eu te quero perto. Estou
                  morrendo de saudades do seu sorriso, do seu cheiro e até dos
                  seus ronquinhos.
                </p>
                <p>Aproveite seus dias aí, mas volte logo para o meu abraço.</p>
              </div>
              <footer>
                <span>Com amor,</span>
                <span className="hand-signature">Mateus</span>
                <Heart size={19} strokeWidth={1} />
              </footer>
            </article>
          </div>
        </section>
      </main>

      <footer className="editorial-footer">
        <span>
          M <em>&amp;</em> T
        </span>
        <p>FEITO COM SAUDADE, NO RIO DE JANEIRO.</p>
        <button type="button" onClick={openSecret}>
          P.S. Toda história de amor guarda um segredo.{" "}
          <ArrowUpRight size={14} />
        </button>
        <a href="#capa">VOLTAR AO INÍCIO ↑</a>
      </footer>

      <Dialog.Root open={secret} onOpenChange={setSecret}>
        <Dialog.Portal>
          <Dialog.Overlay className="editorial-overlay" />
          <Dialog.Content
            id="easter-egg"
            className="secret-dialog"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              heartButton.current?.focus({ preventScroll: true });
            }}
          >
            <Dialog.Close
              className="dialog-close"
              aria-label="Fechar mensagem secreta"
            >
              <X size={22} />
            </Dialog.Close>
            <Heart size={45} strokeWidth={1} />
            <p className="eyebrow">SEGREDO DESBLOQUEADO</p>
            <Dialog.Title>
              Amor <em>eterno.</em>
            </Dialog.Title>
            <Dialog.Description>
              Você desbloqueou o modo amor eterno.
              <br />
              Algumas coisas não têm fim. Nós somos uma delas.
            </Dialog.Description>
            <span className="hand-signature">Sempre seu, Mateus</span>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root open={lightbox} onOpenChange={setLightbox}>
        <Dialog.Portal>
          <Dialog.Overlay className="editorial-overlay lightbox-overlay" />
          <Dialog.Content
            id="lightbox"
            className="editorial-lightbox"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              photoButton.current?.focus({ preventScroll: true });
            }}
          >
            <Dialog.Title className="sr-only">
              Nossas memórias em tela cheia
            </Dialog.Title>
            <Dialog.Description className="lightbox-caption">
              {photo.caption} · {String(activePhoto + 1).padStart(2, "0")} /{" "}
              {String(photographs.length).padStart(2, "0")}
            </Dialog.Description>
            <Dialog.Close
              className="dialog-close"
              aria-label="Fechar foto ampliada"
            >
              <X size={24} />
            </Dialog.Close>
            <img src={photo.src} alt={photo.alt} width="900" height="1100" />
            <button
              type="button"
              className="lightbox-prev"
              aria-label="Foto anterior ampliada"
              onClick={() => changePhoto(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              className="lightbox-next"
              aria-label="Próxima foto ampliada"
              onClick={() => changePhoto(1)}
            >
              <ArrowRight />
            </button>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

export default App;
