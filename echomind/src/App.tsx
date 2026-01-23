import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db/database";
import { FileUploader } from "./components/FileUploader";
import { FileText, Trash2, BrainCircuit } from "lucide-react";

function App() {
  const documents = useLiveQuery(() => db.documents.toArray());

  const deleteDocument = async (id?: number) => {
    if (id) await db.documents.delete(id);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
      <header className="max-w-4xl mx-auto mb-12 flex items-center gap-3">
        <BrainCircuit className="text-blue-400" size={40} />
        <h1 className="text-3xl font-bold tracking-tight">EchoMind <span className="text-blue-500 text-sm font-normal">v2026</span></h1>
      </header>

      <main className="max-w-4xl mx-auto space-y-8">
        <section>
          <h2 className="text-xl font-semibold mb-4">Knowledge Intake</h2>
          <FileUploader />
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">Your Second Brain</h2>
          
          {!documents ? (
            <p className="text-slate-500">Initializing database...</p>
          ) : documents.length === 0 ? (
            <div className="bg-slate-800/50 rounded-xl p-12 text-center border border-slate-700">
              <p className="text-slate-400">No documents yet. Upload a PDF to start training your local AI.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {documents.map((doc) => (
                <div 
                  key={doc.id} 
                  className="flex items-center justify-between p-4 bg-slate-800 border border-slate-700 rounded-lg hover:border-blue-500/50 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-blue-500/10 rounded-md">
                      <FileText className="text-blue-400" size={20} />
                    </div>
                    <div>
                      <h3 className="font-medium">{doc.title}</h3>
                      <p className="text-xs text-slate-500">
                        Added {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => deleteDocument(doc.id)}
                    className="p-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;