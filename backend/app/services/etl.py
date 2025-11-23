import json
import os
from pathlib import Path

# Robust Path Configuration
# Base dir is where this file is located (backend/app/services)
BASE_DIR = Path(__file__).resolve().parent.parent.parent
DATA_DIR = BASE_DIR / 'data'
RAW_DIR = DATA_DIR / 'raw'
PROCESSED_DIR = DATA_DIR / 'processed'

# Input/Output Paths
# We look for PNS_2019.txt in backend/data/raw/ OR in the project root (fallback)
INPUT_FILE = RAW_DIR / 'PNS_2019.txt'
PROJECT_ROOT_FILE = BASE_DIR.parent / 'PNS_2019.txt'

if not INPUT_FILE.exists():
    if PROJECT_ROOT_FILE.exists():
        print(f"Input file found at project root: {PROJECT_ROOT_FILE}")
        INPUT_FILE = PROJECT_ROOT_FILE
    else:
        print(f"WARNING: Input file not found at {INPUT_FILE} or {PROJECT_ROOT_FILE}")

OUTPUT_FILE = PROCESSED_DIR / 'processed_data.json'

# Column Positions (0-based index)
POS_UF_START = 0
POS_UF_END = 2
POS_SEX_START = 68 # Length 1
POS_HEIGHT_START = 613 # Length 3

# Mappings
UF_MAP = {
    '11': {'sigla': 'RO', 'regiao': 'Norte'},
    '12': {'sigla': 'AC', 'regiao': 'Norte'},
    '13': {'sigla': 'AM', 'regiao': 'Norte'},
    '14': {'sigla': 'RR', 'regiao': 'Norte'},
    '15': {'sigla': 'PA', 'regiao': 'Norte'},
    '16': {'sigla': 'AP', 'regiao': 'Norte'},
    '17': {'sigla': 'TO', 'regiao': 'Norte'},
    '21': {'sigla': 'MA', 'regiao': 'Nordeste'},
    '22': {'sigla': 'PI', 'regiao': 'Nordeste'},
    '23': {'sigla': 'CE', 'regiao': 'Nordeste'},
    '24': {'sigla': 'RN', 'regiao': 'Nordeste'},
    '25': {'sigla': 'PB', 'regiao': 'Nordeste'},
    '26': {'sigla': 'PE', 'regiao': 'Nordeste'},
    '27': {'sigla': 'AL', 'regiao': 'Nordeste'},
    '28': {'sigla': 'SE', 'regiao': 'Nordeste'},
    '29': {'sigla': 'BA', 'regiao': 'Nordeste'},
    '31': {'sigla': 'MG', 'regiao': 'Sudeste'},
    '32': {'sigla': 'ES', 'regiao': 'Sudeste'},
    '33': {'sigla': 'RJ', 'regiao': 'Sudeste'},
    '35': {'sigla': 'SP', 'regiao': 'Sudeste'},
    '41': {'sigla': 'PR', 'regiao': 'Sul'},
    '42': {'sigla': 'SC', 'regiao': 'Sul'},
    '43': {'sigla': 'RS', 'regiao': 'Sul'},
    '50': {'sigla': 'MS', 'regiao': 'Centro-Oeste'},
    '51': {'sigla': 'MT', 'regiao': 'Centro-Oeste'},
    '52': {'sigla': 'GO', 'regiao': 'Centro-Oeste'},
    '53': {'sigla': 'DF', 'regiao': 'Centro-Oeste'}
}

SEX_MAP = {
    '1': 'Masculino',
    '2': 'Feminino'
}

def run_etl():
    print(f"Starting ETL process...")
    print(f"Reading from: {INPUT_FILE}")
    print(f"Writing to: {OUTPUT_FILE}")
    
    data_agg = {} # Key: (UF_CODE, SEX_CODE), Value: {sum_height: float, count: int}

    if not INPUT_FILE.exists():
        print("CRITICAL ERROR: Input file does not exist.")
        return

    try:
        with open(INPUT_FILE, 'r', encoding='latin-1') as f: # Added encoding safety
            count = 0
            for line in f:
                count += 1
                if count % 50000 == 0:
                    print(f"Processed {count} lines...")

                # Extract raw
                # Python slices handle out of bounds gracefully
                if len(line) < 620: continue 

                uf_code = line[POS_UF_START:POS_UF_END]
                sex_code = line[POS_SEX_START]
                height_str = line[POS_HEIGHT_START:POS_HEIGHT_START+3]

                # Validate
                if uf_code not in UF_MAP: continue
                if sex_code not in SEX_MAP: continue
                
                try:
                    height = int(height_str)
                    # Filter reasonable heights (50cm to 230cm)
                    if height < 50 or height > 230: continue
                except ValueError:
                    continue

                # Aggregate
                key = (uf_code, sex_code)
                if key not in data_agg:
                    data_agg[key] = {'sum': 0, 'count': 0}
                
                data_agg[key]['sum'] += height
                data_agg[key]['count'] += 1

        # Final Processing
        results = []
        for (uf_code, sex_code), stats in data_agg.items():
            avg_height = stats['sum'] / stats['count']
            uf_info = UF_MAP[uf_code]
            
            results.append({
                'uf_code': uf_code,
                'uf_sigla': uf_info['sigla'],
                'region': uf_info['regiao'],
                'sex': SEX_MAP[sex_code],
                'average_height': round(avg_height, 2),
                'sample_size': stats['count']
            })

        # Save
        PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
        with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
            json.dump(results, f, indent=2, ensure_ascii=False)
            
        print(f"ETL Completed. Data saved to {OUTPUT_FILE}")
        print(f"Total groups: {len(results)}")

    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    run_etl()
