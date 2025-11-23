# Visualização de Altura Média - PNS 2019 🇧🇷

Dashboard interativo de Ciência de Dados utilizando microdados da Pesquisa Nacional de Saúde (PNS) 2019 do IBGE. O projeto apresenta um mapa de calor vetorial (Choropleth) da altura média da população brasileira, com filtros dinâmicos e arquitetura moderna.

## Preview

Interface profissional desenvolvida com **Next.js**, **Tailwind CSS** e **D3.js**.

* **Mapa Vetorial**: Renderização SVG de alta performance (`react-simple-maps`).
* **UX/UI**: Design limpo (Clean Design), paleta de cores Indigo/Slate e componentes interativos.
* **Dados Reais**: ETL processado com Python/Pandas sobre a base bruta do IBGE.

## 🏗 Arquitetura e Fluxo de Dados

O projeto segue uma arquitetura desacoplada (Client-Server) projetada para escalabilidade e performance.

### 🗺️ Big Picture (Fluxograma)

```mermaid
graph TD
    subgraph Data Engineering [Engenharia de Dados]
        RAW[PNS_2019.txt] -->|ETL Python| PANDAS[Pandas Clean & Aggregate]
        PANDAS -->|JSON| PROCESSED[processed_data.json]
    end

    subgraph Backend [API Service]
        FASTAPI[FastAPI Server] -->|Lê| PROCESSED
        FASTAPI -->|Expõe| ENDPOINTS{/api/heatmap}
    end

    subgraph Frontend [Next.js Application]
        USER[Usuário] -->|Interage| UI[Dashboard UI]
        UI -->|Fetch Data| FASTAPI
        UI -->|Renderiza| MAP[Mapa SVG D3]
        MAP -->|Usa| TOPO[brazil-states.json]
    end
```

### Componentes Principais

1. **Backend (Python/FastAPI)**:

   * **ETL Autônomo**: Script que lê o arquivo `PNS_2019.txt` (Fixed Width) em streaming, aplica limpeza de outliers e agrega dados.
   * **API REST**: Serve metadados e dados filtrados em tempo real.
   * **Isolamento**: Ambiente virtual único e uso de `pathlib` para robustez de caminhos.
2. **Frontend (React/Next.js)**:

   * **Visualização**: Mapa do Brasil SVG com escala de cores linear (`d3-scale`).
   * **Interatividade**: Tooltips flutuantes e filtros laterais responsivos.
   * **Estilização**: Tailwind CSS com design system consistente.

## 🚀 Como Executar

### Pré-requisitos

* Python 3.10+
* Node.js 18+
* Arquivo `PNS_2019.txt` colocado manualmente em `backend/data/raw/` (devido ao tamanho, não está no repo).

---

### 🍎 Mac & 🐧 Linux (Automático)

Use o script automático na raiz do projeto.

**Terminal 1 (Backend):**
```bash
./start.sh backend
```

**Terminal 2 (Frontend):**
```bash
./start.sh frontend
```

### 🍎 Mac & 🐧 Linux (Manual)

Caso prefira rodar comando por comando:

**1. Backend**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Iniciar API (na raiz do projeto)
# Certifique-se de estar na pasta raiz, não dentro de backend/
cd ..
uvicorn backend.app.main:app --reload --port 8000
```

**2. Frontend**
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

---

### 🪟 Windows

No Windows (PowerShell), rode os comandos manualmente:

**Terminal 1 - Backend**
```powershell
cd backend
# Criar e ativar venv
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Iniciar servidor (certifique-se que a porta 8000 está livre)
# Volte para a raiz para rodar o uvicorn corretamente
cd ..
uvicorn backend.app.main:app --reload --port 8000
```

**Terminal 2 - Frontend**
```powershell
cd frontend
npm install --legacy-peer-deps
npm run dev
```

**Para rodar o ETL (se necessário):**
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python app/services/etl.py
```

---

## 🧪 Testes e QA (Quality Assurance)

O projeto possui cobertura de testes automatizados para garantir a qualidade do código.

### Backend (Pytest)

Para rodar os testes unitários e verificar a cobertura de código da API:

```bash
cd backend
# (Ative o venv antes)
pip install pytest-cov
python -m pytest --cov=app --cov-report=term-missing
```

*Isso gerará um relatório mostrando a porcentagem de cobertura das linhas de código.*

### Frontend (Jest)

Para rodar os testes de componentes e verificar a cobertura do Frontend:

```bash
cd frontend
npm test -- --coverage
```

*O relatório de cobertura será exibido no terminal e salvo na pasta `coverage/`.*

## 📊 Engenharia de Dados

* **Engenharia Reversa**: Identificação estatística das colunas no arquivo de largura fixa (sem dicionário oficial).
  * **UF**: Colunas 0-2.
  * **Sexo**: Coluna 68.
  * **Altura**: Colunas 613-616.
* **Limpeza**: Remoção de valores nulos e alturas irreais (<50cm ou >230cm).
* **GeoJSON**: Utilização da malha oficial do IBGE convertida para TopoJSON para performance.

## 🛠 Stack Tecnológica

* **Backend**: Python, FastAPI, Pandas, Pytest.
* **Frontend**: Next.js 14 (App Router), React 19, Tailwind CSS, D3.js, Jest.
* **Visualização**: React Simple Maps, D3 Scale.
