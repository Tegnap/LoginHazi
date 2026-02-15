import { useState } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import './App.css';

export const App = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [tokenData, setTokenData] = useState(null);

  const BASE_URL = 'https://localhost:7087/api/Login'; 

  const sha256 = async (message) => {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  const handleLogin = async () => {
    try {
      setToken('');
      setTokenData(null);


      const saltResponse = await axios.get(`${BASE_URL}/GetSalt?username=${username}`);
      const salt = saltResponse.data; 
      console.log("Kapott salt: ", salt);      

      const saltedPassword = password + salt;
      const hashedPassword = await sha256(saltedPassword);
      console.log("Hashelt verzió: ", hashedPassword);


      const loginResponse = await axios.post(`${BASE_URL}/Login`, {
        loginName: username,
        hash: hashedPassword,
      });

  
      const receivedToken = loginResponse.data;
      setToken(receivedToken);
      console.log("Token: ", receivedToken);
      
      const decoded = jwtDecode(receivedToken);
      console.log("Dekódolt token: ", decoded);
      setTokenData(decoded);

    } catch (error) {
      console.error("Hitelesítés sikertelen: ", error);
    }
  };

  return (
    <div style={{ padding: '28px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      {token ? (
        <div>
          <h1 style={{ color: 'green' }}>Be van jelentkezve - Üdvözöljük!</h1>
          
          <div style={{ marginTop: '28px', border: '2px solid #4CAF50', borderRadius: '8px', padding: '15px', backgroundColor: '#f9fff9' }}>
            <h2>A munkamenet adatai</h2>
            
            <p><strong>A nyers JWT Token:</strong></p>
            <code style={{ display: 'block', wordBreak: 'break-all', background: '#e0e0e0', padding: '10px', borderRadius: '4px' }}>
              {token}
            </code>

            <h3 style={{ marginTop: '20px' }}>Dekódolt adatok:</h3>
            {tokenData ? (
              <div style={{ background: '#fff', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  {JSON.stringify(tokenData, null, 2)}
                </pre>
              </div>
            ) : (
              <p>Adatok betöltése...</p>
            )}
          </div>
          
          <br />
          <button 
            onClick={() => { setToken(''); setTokenData(null); }}
            style={{ padding: '10px 20px', cursor: 'pointer', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px' }}
          >
            Kijelentkezés
          </button>
        </div>
      ) : (
        <div style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
          <h1>Bejelentkezés</h1>
          
          <div style={{ marginBottom: '10px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Felhasználó </label>
            <input 
              type="text"
              placeholder='felhasználónév'
              value={username}
              onChange={(event) => setUsername(event.target.value)} 
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Jelszó </label>
            <input 
              type="password"
              placeholder='jelszó'
              value={password}
              onChange={(event) => setPassword(event.target.value)} 
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
            />
          </div>
          
          <button 
            onClick={handleLogin}
            style={{ width: '100%', padding: '10px', cursor: 'pointer', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', fontSize: '16px' }}
          >
            Bejelentkezés
          </button>
        </div>
      )}
    </div>
  );
};