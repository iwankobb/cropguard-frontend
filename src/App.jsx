import { useState, useRef, useCallback } from "react";
import { analyzeImage } from "./services/api";
import "./App.css";

export default function App() {
  const [imgFile, setImgFile]     = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState(null);
  const [dragOver, setDragOver]   = useState(false);
  const [treatTab, setTreatTab]   = useState("chemical");
  const fileRef   = useRef(null);
  const resultRef = useRef(null);

  const loadFile = (file) => {
    if (!file?.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG or WebP).");
      return;
    }
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    loadFile(e.dataTransfer.files[0]);
  }, []);

  const analyze = async () => {
    if (!imgFile) return;
    setAnalyzing(true);
    setError(null);
    try {
      const data = await analyzeImage(imgFile);
      if (data.error) { setError(data.error); }
      else {
        setResult(data);
        setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 200);
      }
    } catch {
      setError("Could not reach the Flask server. Make sure it is running on port 5000.");
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => { setImgFile(null); setImgPreview(null); setResult(null); setError(null); };

  const sev = { none:"#DCFCE7|#166534", mild:"#FEF9C3|#854D0E", moderate:"#FED7AA|#9A3412", severe:"#FEE2E2|#991B1B" };
  const sevStyle = (s) => { const [bg,c]=(sev[s]||sev.mild).split("|"); return {background:bg,color:c,padding:"4px 14px",borderRadius:100,fontSize:13,fontWeight:600}; };

  return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#F0F7F4",minHeight:"100vh",color:"#162320"}}>

      {/* Header */}
      <header style={{background:"#1B4332",padding:"0 2rem",height:60,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{background:"#D4A017",borderRadius:8,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🌿</div>
          <span style={{color:"#fff",fontSize:20,fontWeight:700}}>CropGuard AI</span>
        </div>
        <span style={{color:"rgba(255,255,255,0.5)",fontSize:12}}>GCTU FINAL YEAR PROJECT · 2026</span>
      </header>

      {/* Hero */}
      <div style={{background:"linear-gradient(135deg,#0A2818,#1B4332,#2D6A4F)",padding:"3rem 1.5rem",textAlign:"center",color:"#fff"}}>
        <div style={{display:"inline-block",background:"rgba(212,160,23,0.2)",border:"1px solid rgba(212,160,23,0.4)",color:"#F0C535",fontSize:11,fontWeight:700,letterSpacing:"0.1em",padding:"4px 16px",borderRadius:100,marginBottom:"1rem"}}>
          🇬🇭 BUILT FOR GHANAIAN FARMERS
        </div>
        <h1 style={{fontSize:"clamp(1.8rem,4vw,2.8rem)",fontWeight:700,margin:"0 auto 1rem",maxWidth:600,lineHeight:1.2}}>
          Detect Crop Diseases Instantly with AI
        </h1>
        <p style={{color:"rgba(255,255,255,0.7)",fontSize:15,maxWidth:480,margin:"0 auto",lineHeight:1.75}}>
          Upload a photo of your crop leaf and get an instant diagnosis with treatment recommendations.
        </p>
      </div>

      {/* Main */}
      <div style={{maxWidth:820,margin:"0 auto",padding:"2rem 1.5rem"}}>

        {/* Upload card */}
        <div style={{background:"#fff",borderRadius:16,border:"1px solid #D1E8DC",marginBottom:"1.5rem",overflow:"hidden"}}>
          <div style={{padding:"1.5rem 2rem"}}>
            <h2 style={{fontSize:"1.2rem",fontWeight:700,margin:"0 0 0.3rem"}}>Upload Crop Image</h2>
            <p style={{color:"#3D5A52",fontSize:14,margin:"0 0 1.2rem",lineHeight:1.6}}>
              Take a clear, well-lit photo of the affected leaf, stem or fruit.
            </p>

            {!imgPreview ? (
              <div
                onClick={() => fileRef.current.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                style={{border:`2px dashed ${dragOver?"#1B4332":"#B2D4C4"}`,borderRadius:12,padding:"2.5rem 1.5rem",textAlign:"center",cursor:"pointer",background:dragOver?"#E4F2EC":"#FAFCFB",transition:"all 0.2s"}}
              >
                <div style={{fontSize:48,marginBottom:"0.75rem"}}>📷</div>
                <p style={{fontWeight:600,margin:"0 0 0.3rem"}}>Drop your image here, or click to browse</p>
                <p style={{color:"#6B8C82",fontSize:13,margin:0}}>JPG, PNG, WebP supported</p>
                <input ref={fileRef} type="file" accept="image/*" onChange={(e)=>loadFile(e.target.files[0])} style={{display:"none"}} />
              </div>
            ) : (
              <div>
                <div style={{position:"relative",borderRadius:12,overflow:"hidden",marginBottom:"1rem"}}>
                  <img src={imgPreview} alt="Uploaded crop" style={{width:"100%",maxHeight:280,objectFit:"cover",display:"block"}} />
                  <button onClick={reset} style={{position:"absolute",top:10,right:10,background:"rgba(0,0,0,0.5)",color:"#fff",border:"none",borderRadius:"50%",width:28,height:28,cursor:"pointer",fontSize:14}}>✕</button>
                </div>
                <button
                  onClick={analyze}
                  disabled={analyzing}
                  style={{width:"100%",background:analyzing?"#2D6A4F":"#1B4332",color:"#fff",border:"none",borderRadius:10,padding:"12px",fontSize:15,fontWeight:600,cursor:analyzing?"wait":"pointer",fontFamily:"inherit"}}
                >
                  {analyzing ? "🔬 Analysing your crop..." : "🔍 Detect Disease"}
                </button>
              </div>
            )}

            {error && (
              <div style={{background:"#FEE2E2",border:"1px solid #FCA5A5",borderRadius:10,padding:"0.75rem 1rem",marginTop:"1rem",color:"#991B1B",fontSize:14}}>
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        {result && (
          <div ref={resultRef} style={{background:"#fff",borderRadius:16,border:"1px solid #D1E8DC",overflow:"hidden"}}>

            {/* Result header */}
            <div style={{background:result.is_healthy?"#155e2e":"#0A2818",padding:"1.5rem 2rem"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:"1rem",flexWrap:"wrap"}}>
                <div style={{flex:1}}>
                  <span style={{background:"rgba(255,255,255,0.15)",color:"#fff",fontSize:11,fontWeight:700,letterSpacing:"0.1em",padding:"3px 12px",borderRadius:100,display:"inline-block",marginBottom:"0.6rem"}}>
                    {result.crop || "CROP"}
                  </span>
                  <h2 style={{color:"#fff",fontSize:"clamp(1.2rem,3vw,1.6rem)",margin:"0 0 0.5rem",fontWeight:700,lineHeight:1.2}}>
                    {result.is_healthy ? "✅ " : "🦠 "}{result.disease_name || "Analysis Complete"}
                  </h2>
                  <p style={{color:"rgba(255,255,255,0.75)",fontSize:14,margin:0,lineHeight:1.65,maxWidth:440}}>
                    {result.description}
                  </p>
                </div>
                <div style={{background:"rgba(255,255,255,0.1)",borderRadius:12,padding:"1rem 1.2rem",textAlign:"center",minWidth:100,flexShrink:0}}>
                  <div style={{color:"rgba(255,255,255,0.6)",fontSize:10,fontWeight:700,letterSpacing:"0.1em",marginBottom:4}}>CONFIDENCE</div>
                  <div style={{color:"#fff",fontSize:"2rem",fontWeight:700,lineHeight:1}}>{result.confidence}%</div>
                  <div style={{background:"rgba(255,255,255,0.2)",height:4,borderRadius:4,marginTop:8}}>
                    <div style={{background:"#fff",height:"100%",width:`${result.confidence}%`,borderRadius:4}} />
                  </div>
                </div>
              </div>
            </div>

            <div style={{padding:"1.5rem 2rem"}}>

              {/* Severity badge */}
              {result.severity && result.severity !== "none" && (
                <div style={{marginBottom:"1.5rem"}}>
                  <span style={sevStyle(result.severity)}>
                    {result.severity.charAt(0).toUpperCase()+result.severity.slice(1)} Severity
                  </span>
                </div>
              )}

              {/* Symptoms */}
              {result.symptoms?.length > 0 && (
                <div style={{marginBottom:"1.5rem"}}>
                  <h3 style={{fontSize:15,fontWeight:600,margin:"0 0 0.75rem"}}>🔍 Symptoms Observed</h3>
                  {result.symptoms.map((s,i) => (
                    <div key={i} style={{display:"flex",gap:10,padding:"7px 0",borderBottom:"1px solid #D1E8DC",alignItems:"flex-start"}}>
                      <span style={{color:"#D4A017",fontWeight:700,flexShrink:0}}>→</span>
                      <span style={{fontSize:14,color:"#3D5A52",lineHeight:1.55}}>{s}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Causes */}
              {result.causes && (
                <div style={{marginBottom:"1.5rem"}}>
                  <h3 style={{fontSize:15,fontWeight:600,margin:"0 0 0.75rem"}}>⚗️ Root Cause</h3>
                  <div style={{background:"#FFF8E7",border:"1px solid #FDE68A",borderRadius:10,padding:"0.875rem 1rem",fontSize:14,color:"#3D5A52",lineHeight:1.7}}>
                    {result.causes}
                  </div>
                </div>
              )}

              {/* Treatment tabs */}
              {(result.chemical_treatment?.length > 0 || result.organic_treatment?.length > 0) && (
                <div style={{marginBottom:"1.5rem"}}>
                  <h3 style={{fontSize:15,fontWeight:600,margin:"0 0 0.75rem"}}>💊 Treatment Recommendations</h3>
                  <div style={{display:"flex",gap:8,marginBottom:"0.75rem"}}>
                    {["chemical","organic"].map(tab => (
                      <button key={tab} onClick={()=>setTreatTab(tab)} style={{padding:"6px 16px",borderRadius:8,border:"none",cursor:"pointer",fontSize:13,fontWeight:500,fontFamily:"inherit",background:treatTab===tab?"#1B4332":"#EDF4F0",color:treatTab===tab?"#fff":"#3D5A52"}}>
                        {tab==="chemical"?"🧪 Chemical":"🌿 Organic"}
                      </button>
                    ))}
                  </div>
                  <div style={{background:"#F6FAF8",border:"1px solid #D1E8DC",borderRadius:12,padding:"1rem 1.1rem"}}>
                    {(treatTab==="chemical"?result.chemical_treatment:result.organic_treatment).map((t,i,arr) => (
                      <div key={i} style={{display:"flex",gap:12,padding:"8px 0",borderBottom:i<arr.length-1?"1px solid #D1E8DC":"none",alignItems:"flex-start"}}>
                        <div style={{width:20,height:20,borderRadius:"50%",background:"#1B4332",color:"#fff",fontSize:11,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,flexShrink:0,marginTop:2}}>{i+1}</div>
                        <p style={{margin:0,fontSize:14,color:"#3D5A52",lineHeight:1.6}}>{t}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prevention */}
              {result.preventive_measures?.length > 0 && (
                <div style={{marginBottom:"1.5rem"}}>
                  <h3 style={{fontSize:15,fontWeight:600,margin:"0 0 0.75rem"}}>🛡️ Preventive Measures</h3>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:"0.75rem"}}>
                    {result.preventive_measures.map((m,i) => (
                      <div key={i} style={{background:"#F0F7F4",borderRadius:10,padding:"0.75rem 1rem",fontSize:13,color:"#3D5A52",lineHeight:1.55,borderLeft:"3px solid #1B4332"}}>
                        {m}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={reset} style={{background:"transparent",border:"1.5px solid #1B4332",color:"#1B4332",borderRadius:10,padding:"9px 1.25rem",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
                ← Analyse Another Crop
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer style={{background:"#0A2818",padding:"2rem 1.5rem",textAlign:"center",marginTop:"2rem"}}>
        <p style={{color:"rgba(255,255,255,0.5)",fontSize:13,margin:"0 0 0.3rem"}}>
          Ghana Communication Technology University (GCTU) · Final Year Project · 2026
        </p>
        <p style={{color:"rgba(255,255,255,0.3)",fontSize:12,margin:0}}>
          Wiafe Benedict · Hiaw Ntow Iwan · Fiati Donney · Supervisor: Mrs. Abigail Wiafe
        </p>
      </footer>
    </div>
  );
}