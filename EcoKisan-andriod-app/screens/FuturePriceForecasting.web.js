import React, { useState } from 'react';

const COLORS = {
  primaryYellow: '#fdd835',
  darkGreen: '#33691e',
  lightGreen: '#dcedc8',
  lightBorder: '#aed581',
};

// Dummy data for dropdowns (replace with API if needed)
const data = {
  Wheat: {
    Karnataka: {
      Bangalore: ['Market1', 'Market2'],
      Mysore: ['Market3', 'Market4'],
    },
    Maharashtra: {
      Pune: ['Market5', 'Market6']
    }
  },
  Rice: {
    TamilNadu: {
      Chennai: ['Market7'],
    }
  }
};

const styles = {
  container: {
    backgroundColor: COLORS.lightGreen,
    minHeight: '100vh',
    padding: '16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  headerTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: COLORS.darkGreen,
    flex: 1,
    textAlign: 'center',
  },
  backButton: {
    padding: '8px',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    fontSize: '28px',
    color: COLORS.darkGreen,
  },
  form: {
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    maxWidth: '600px',
    margin: '0 auto',
  },
  label: {
    display: 'block',
    fontWeight: '600',
    marginTop: '8px',
    marginBottom: '4px',
  },
  select: {
    width: '100%',
    padding: '8px',
    border: `1px solid ${COLORS.lightBorder}`,
    borderRadius: '6px',
    marginBottom: '8px',
  },
  dateInput: {
    width: '100%',
    padding: '8px',
    border: `1px solid ${COLORS.lightBorder}`,
    borderRadius: '6px',
    marginBottom: '8px',
  },
  button: {
    width: '100%',
    backgroundColor: COLORS.primaryYellow,
    padding: '12px',
    borderRadius: '8px',
    marginTop: '12px',
    color: COLORS.darkGreen,
    fontWeight: 'bold',
    fontSize: '16px',
    border: 'none',
    cursor: 'pointer',
  },
  error: {
    color: 'red',
    marginTop: '8px',
    textAlign: 'center',
  },
  result: {
    marginTop: '24px',
    backgroundColor: '#fff',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    maxWidth: '600px',
    margin: '0 auto',
  },
  resultTitle: {
    fontWeight: 'bold',
    fontSize: '18px',
    marginBottom: '16px',
    color: COLORS.primaryYellow,
    textAlign: 'center',
  },
  resultTable: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    backgroundColor: COLORS.lightBorder,
  },
  th: {
    padding: '12px',
    border: `1px solid ${COLORS.darkGreen}`,
    color: COLORS.darkGreen,
  },
  td: {
    padding: '12px',
    border: `1px solid ${COLORS.lightBorder}`,
    textAlign: 'center',
  },
};

export default function FuturePriceForecasting() {
  const [commodity, setCommodity] = useState('');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [market, setMarket] = useState('');
  const [variety, setVariety] = useState('Hybrid');
  const [grade, setGrade] = useState('FAQ');
  const [predictionDate, setPredictionDate] = useState(new Date().toISOString().split('T')[0]);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const states = commodity ? Object.keys(data[commodity]) : [];
  const districts = stateName ? Object.keys(data[commodity][stateName]) : [];
  const markets = district ? data[commodity][stateName][district] : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!commodity || !stateName || !district || !market) {
      setError('Please select all required fields');
      return;
    }

    setLoading(true);
    const date = new Date(predictionDate);
    const input = {
      "District Name": district,
      "Market Name": market,
      "Commodity": commodity,
      "Variety": variety,
      "Grade": grade,
      "day": date.getDate(),
      "month": date.getMonth() + 1,
      "year": date.getFullYear(),
    };

    try {
      const response = await fetch('https://ecokisan-ml.onrender.com/predict_prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const prediction = await response.json();
      setResult(prediction);

    } catch (err) {
      console.error(err);
      setError(`Failed to fetch prediction: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <button style={styles.backButton} onClick={() => window.history.back()}>
          &#x2190;
        </button>
        <span style={styles.headerTitle}>Future Price Forecasting</span>
        <div style={{ width: '28px' }} />
      </header>

      {/* Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <label style={styles.label}>Commodity</label>
        <select
          value={commodity}
          onChange={e => { setCommodity(e.target.value); setStateName(''); setDistrict(''); setMarket(''); }}
          style={styles.select}
        >
          <option value="">Select Commodity</option>
          {Object.keys(data).map((c, i) => <option key={i} value={c}>{c}</option>)}
        </select>

        <label style={styles.label}>State</label>
        <select
          value={stateName}
          onChange={e => { setStateName(e.target.value); setDistrict(''); setMarket(''); }}
          style={styles.select}
        >
          <option value="">Select State</option>
          {states.map((s, i) => <option key={i} value={s}>{s}</option>)}
        </select>

        <label style={styles.label}>District</label>
        <select
          value={district}
          onChange={e => { setDistrict(e.target.value); setMarket(''); }}
          style={styles.select}
        >
          <option value="">Select District</option>
          {districts.map((d, i) => <option key={i} value={d}>{d}</option>)}
        </select>

        <label style={styles.label}>Market</label>
        <select value={market} onChange={e => setMarket(e.target.value)} style={styles.select}>
          <option value="">Select Market</option>
          {markets.map((m, i) => <option key={i} value={m}>{m}</option>)}
        </select>

        <label style={styles.label}>Variety</label>
        <select value={variety} onChange={e => setVariety(e.target.value)} style={styles.select}>
          <option value="Hybrid">Hybrid</option>
          <option value="Desi">Desi</option>
          <option value="Local">Local</option>
        </select>

        <label style={styles.label}>Grade</label>
        <select value={grade} onChange={e => setGrade(e.target.value)} style={styles.select}>
          <option value="FAQ">FAQ</option>
          <option value="A">A</option>
          <option value="B">B</option>
        </select>

        <label style={styles.label}>Prediction Date</label>
        <input
          type="date"
          value={predictionDate}
          onChange={e => setPredictionDate(e.target.value)}
          style={styles.dateInput}
        />

        {error && <span style={styles.error}>{error}</span>}

        <button type="submit" style={styles.button} disabled={loading}>
          {loading ? 'Predicting...' : '🔍 Predict'}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div style={styles.result}>
          <h2 style={styles.resultTitle}>📊 Predicted Prices</h2>
          <table style={styles.resultTable}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Min Price</th>
                <th style={styles.th}>Max Price</th>
                <th style={styles.th}>Modal Price</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={styles.td}>{predictionDate}</td>
                <td style={styles.td}>₹{result["Min Price"]}</td>
                <td style={styles.td}>₹{result["Max Price"]}</td>
                <td style={styles.td}>₹{result["Modal Price"]}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}