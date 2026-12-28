# 🌟 Vic Duarte - Site Profissional

[![Deploy Status](https://img.shields.io/badge/deploy-vercel-black?logo=vercel)](https://vicduarte.com.br)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> Site profissional de Victoria Duarte - Especialista em Gestão de Projetos, Agilidade e Liderança

## 🚀 Sobre o Projeto

Site profissional multi-páginas desenvolvido para apresentar o portfólio, disciplinas, consultorias, palestras e publicações de Vic Duarte, professora de pós-graduação e especialista em metodologias ágeis e inteligência artificial aplicada à gestão de projetos.

**🌐 Acesse:** [vicduarte.com.br](https://vicduarte.com.br)

## ✨ Funcionalidades

- **📚 Disciplinas:** Pós-graduação e cursos livres com links para NotebookLM
- **💼 Consultorias:** Serviços de transformação ágil e gestão de projetos
- **🎤 Palestras:** Talks e workshops sobre agilidade e liderança
- **📖 Livro:** "IA na Gestão de Projetos" - Download gratuito e compra
- **📝 Publicações:** Artigos no LinkedIn sobre metodologias ágeis
- **📸 Momentos Profissionais:** Carrossel com fotos de eventos e workshops
- **🎓 PROFESSOR-ENADE:** Questões por competências para Engenharia Civil e Arquitetura e Urbanismo, com IA e auditoria editorial

## 🛠️ Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Framework CSS:** Bootstrap 5
- **Ícones:** Font Awesome 6
- **Fontes:** Google Fonts (Inter)
- **Deploy:** Vercel
- **Domínio:** GoDaddy

## 📁 Estrutura do Projeto

```
VicDuarte/
├── index.html              # Página principal
├── disciplinas.html        # Disciplinas e cursos
├── consultorias.html       # Serviços de consultoria
├── palestras.html          # Palestras e talks
├── livro.html             # Página dedicada ao livro
├── publicacoes.html       # Publicações LinkedIn
├── professor-enade.html   # PROFESSOR-ENADE: gerador de questões ENADE multi-curso (Engenharia Civil, Arquitetura e Urbanismo)
├── api/
│   └── generate-professor-enade.js  # Função serverless de geração e validação com IA
└── static/
    ├── css/
    │   └── style.css      # Estilos customizados
    ├── js/
    │   └── main.js        # Scripts JavaScript
    └── images/            # Imagens e assets
```

## 🎨 Design

- **Cores principais:** 
  - Azul escuro: `#092140`
  - Laranja/Vermelho: `#BF452A`
- **Tipografia:** Inter (Google Fonts)
- **Layout:** Responsivo e mobile-first
- **Acessibilidade:** ARIA labels, skip links, focus states

## 🚀 Como Executar Localmente

```bash
# Clone o repositório
git clone https://github.com/Vicduartchy/VicDuarte.git

# Entre no diretório
cd VicDuarte

# Abra o index.html no navegador
# Ou use um servidor local (recomendado)
python3 -m http.server 8000
```

Acesse: `http://localhost:8000`

## 📦 Deploy

O site é automaticamente deployado no Vercel a cada push na branch `main`.

O PROFESSOR-ENADE chama a **API nativa do Gemini** (`generativelanguage.googleapis.com`) diretamente pela função serverless, autenticando com a variável de ambiente `GEMINI_API_KEY` (gerada gratuitamente no Google AI Studio). A chave nunca é exposta no navegador.

**URL de produção:** [vicduarte.com.br](https://vicduarte.com.br)

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👩‍💼 Sobre Vic Duarte

**Victoria Duarte** é especialista em gestão de projetos, metodologias ágeis e liderança. Professora de pós-graduação em duas instituições e autora do livro "IA na Gestão de Projetos".

### 🔗 Conecte-se

- **LinkedIn:** [Vic Duarte](https://www.linkedin.com/in/vic-duarte/)
- **Site:** [vicduarte.com.br](https://vicduarte.com.br)
- **Contato:** [vicduarte.com.br/contato](https://vicduarte.com.br/contato/)

---

**Desenvolvido com 💙 por Vic Duarte**
