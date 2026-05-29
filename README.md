# Multiple Window 3D Scene

Cena 3D interativa que se estende por múltiplas janelas do browser. Cada janela renderiza sua parte do espaço virtual — mover as janelas move os objetos no mundo.

![Duas nebulas conectadas por plasma orgânico em diagonal](images/Captura%20de%20tela%20de%202026-05-29%2013-54-33.png)

---

## Como funciona

- Cada janela registra sua posição/tamanho no `localStorage`
- O `WindowManager` sincroniza o estado entre janelas em tempo real via evento `storage`
- A cena Three.js usa câmera ortográfica mapeada em coordenadas de tela — cada janela renderiza seu "recorte" do mundo compartilhado
- **Requer Chrome com flag X11** no Linux/Wayland (ver setup abaixo)

---

## Setup

```bash
# Clone ou baixe o projeto
cd multipleWindow3dScene

# Inicie um servidor HTTP local (Live Server do VS Code ou):
python3 -m http.server 8080
```

**Linux com Wayland** — Chrome precisa de X11 para ler `window.screenX/Y`:
```bash
google-chrome --ozone-platform=x11 http://localhost:8080
```

Abra **2 ou mais janelas separadas** (`Ctrl+N`) e mova-as pela tela.

---

## Objetos

| Tipo | Descrição |
|------|-----------|
| `nebula` | Esfera volumétrica suave — múltiplas camadas de glow + nuvem de partículas |
| `ameba` | Blob orgânico com deformação de vértices em tempo real + pseudópodos |
| `cube` | Hipercubo 4D (tesserato) girando em 5 planos simultâneos |
| `agua` | Esfera de água com ondulação de superfície + fluxos helicoidais |

![Nebula verde + nebula vermelha lado a lado com plasma horizontal](images/Captura%20de%20tela%20de%202026-05-29%2013-54-52.png)

![Nebula verde + ameba vermelha conectadas por plasma orgânico](images/Captura%20de%20tela%20de%202026-05-29%2013-55-02.png)

![Tesserato 4D + conexão helix + esfera água — três janelas](images/Captura%20de%20tela%20de%202026-05-29%2013-55-26.png)

---

## Conexões

| Tipo | Descrição |
|------|-----------|
| `organico` | Fluxo de plasma bidirecional — largo nas esferas, estreito no meio |
| `raio` | Relâmpagos fractais (depth 7, regenerados 60×/s) |
| `helix` | Dupla hélice DNA girando com rungs perpendiculares |

![Nebula verde + nebula vermelha com plasma orgânico — janelas sobrepostas](images/Captura%20de%20tela%20de%202026-05-29%2013-54-10.png)

---

## Controles

Dois botões no canto superior direito de cada janela:

- **Botão 1** — alterna o objeto da janela: `nebula → ameba → cube → agua`
- **Botão 2** — alterna a conexão global: `organico → raio → helix`

Cada janela escolhe seu próprio objeto independentemente. A conexão é global (sincronizada entre todas as janelas).

---

## Estrutura

```
multipleWindow3dScene/
├── index.html          # Entry point
├── main.js             # Cena, UI, render loop (~139 linhas)
├── objects.js          # Tipos de objetos 3D (~190 linhas)
├── connections.js      # Tipos de conexão (~144 linhas)
├── WindowManager.js    # Sincronização entre janelas via localStorage
└── three.r124.min.js   # Three.js r124
```

---

## Stack

- **Three.js r124** — render 3D
- **localStorage + storage event** — sync entre janelas
- **window.screenX/Y** — posição real da janela no monitor
- Sem bundler, sem dependências externas

---

*Inspirado em [bgstaal/multipleWindow3dScene](https://github.com/bgstaal/multipleWindow3dScene)*  
*Expandido por Jesus Atou — Kali Linux, 2026*
# celulas_mutaveis
# celulas_mutaveis
