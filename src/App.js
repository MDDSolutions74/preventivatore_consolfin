import FormPreventivatore from "./components/FormPreventivatore";
import ResultTAN from "./components/ResultTAN";
import ResultCapitaleCPI from "./components/ResultCapitaleCPI";
import ResultCessione from "./components/ResultCessione";
import ResultCommissioni from "./components/ResultCommissioni";
import Riepilogo from "./components/Riepilogo";
import { useState } from "react";

function App() {
  // step: 0 = form dati, 1 = risultato TAN, ...
  const [step, setStep] = useState(0);
  // dati: oggetto con tutti i valori raccolti
  const [dati, setDati] = useState(null);

  // Chiamato da FormPreventivatore quando si clicca "Calcola"
  const handleStep1 = (valori) => {
    setDati(valori); // salva i dati
    setStep(1); // vai allo step 2
  };

  // Chiamato da ResultTAN quando si clicca "Calcola Capitale e CPI"
  const handleStep2 = (valori) => {
    setDati(valori); // aggiorna con il TAN calcolato
    setStep(2); // vai allo step 3 (prossimo)
  };

  const handleStep3 = (valori) => { setDati(valori);        setStep(3); };
  const handleStep4 = (v) => { setDati(v); setStep(4); };
  const handleStep5 = (v) => { setDati(v); setStep(5); };

  // Mostra il componente giusto in base allo step corrente
  return (
    <>
      {step === 0 && <FormPreventivatore onProceed={handleStep1} />}
      {step === 1 && (
        <ResultTAN
          dati={dati}
          onBack={() => setStep(0)}
          onProceed={handleStep2}
        />
      )}
       {step === 2 && <ResultCapitaleCPI  dati={dati} onBack={() => setStep(1)} onProceed={handleStep3} />}
       {step === 3 && <ResultCessione     dati={dati} onBack={() => setStep(2)} onProceed={handleStep4} />}
       {step === 4 && <ResultCommissioni  dati={dati} onBack={() => setStep(3)} onProceed={handleStep5} />}
       {step === 5 && <Riepilogo          dati={dati} onBack={() => setStep(4)} />}
    </>
  );
}

export default App;
