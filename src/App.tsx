import { Check, Download, FileSpreadsheet, Gift, Plus, RotateCw, Snowflake, Trash2 } from 'lucide-react';
import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx'; 


interface WheelItem {
  id: string;
  text: string;
  color: string;
}


const COLORS = [
  '#D32F2F', 
  '#2E7D32', 
  '#FBC02D', 
  '#C2185B', 
  '#00695C', 
  '#BF360C', 
  '#558B2F', 
  '#FF8F00', 
];

export default function App() {
 
  const [items, setItems] = useState<WheelItem[]>([
    { id: '1', text: 'Default', color: COLORS[0] },
    { id: '2', text: 'Default', color: COLORS[1] },
    { id: '3', text: 'Default', color: COLORS[2] },
    { id: '4', text: 'Default', color: COLORS[3] },
    { id: '5', text: 'Default', color: COLORS[4] },
  ]);
  
  const [newItemText, setNewItemText] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<WheelItem | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  
  const handleAddItem = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newItemText.trim()) return;
    addItemToState(newItemText.trim());
    setNewItemText('');
  };

  const addItemToState = (text: string) => {
    setItems(prev => {
      const colorIndex = prev.length % COLORS.length;
      const newItem: WheelItem = {
        id: Date.now().toString() + Math.random(),
        text: text,
        color: COLORS[colorIndex]
      };
      return [...prev, newItem];
    });
  };

  const handleDeleteItem = (id: string) => {
    if (isSpinning) return;
    setItems(items.filter(item => item.id !== id));
  };


  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      if (data.length === 0) {
        alert("File Excel kosong!");
        return;
      }

      const newItems: string[] = [];
      data.forEach((row: any) => {
        const nameValue = row['Nama'] || row['nama'] || row['NAMA'] || row['Name'] || row['name'];
        if (nameValue) {
          newItems.push(String(nameValue));
        }
      });

      if (newItems.length > 0) {
        const generatedItems = newItems.map((text, index) => ({
          id: Date.now().toString() + index,
          text: text,
          color: COLORS[index % COLORS.length]
        }));
        setItems(generatedItems);
        alert(`Berhasil mengimport ${newItems.length} nama!`);
      } else {
        alert("Tidak ditemukan kolom 'Nama' di file Excel tersebut.");
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
    
  };

  
  const handleExportExcel = () => {
     
     if (items.length === 0) {
       alert("Belum ada data untuk disimpan.");
       return;
     }

  
     const dataToExport = items.map(item => ({
       Nama: item.text
     }));

     const ws = XLSX.utils.json_to_sheet(dataToExport);
     const wb = XLSX.utils.book_new();
     XLSX.utils.book_append_sheet(wb, ws, "Daftar Peserta");
     XLSX.writeFile(wb, "Daftar_Peserta_SpinWheel.xlsx");
     
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const spinWheel = () => {
    if (isSpinning || items.length < 2) return;

    setIsSpinning(true);
    setWinner(null);

    const randomDegree = Math.floor(Math.random() * 360);
    const newRotation = rotation + 1800 + randomDegree;
    
    setRotation(newRotation);

    const segmentAngle = 360 / items.length;
    const actualRotation = newRotation % 360;
    const winningIndex = Math.floor(((360 - actualRotation) % 360) / segmentAngle);
    
    setTimeout(() => {
      setIsSpinning(false);
      setWinner(items[winningIndex]);
      setShowDialog(true);
    }, 4000); 
  };

  const handleDialogOk = () => {
    setShowDialog(false);
  };

  const handleDialogRemove = () => {
    if (winner) {
      setItems(items.filter(i => i.id !== winner.id));
    }
    setShowDialog(false);
  };

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className="min-h-screen bg-red-50 flex flex-col items-center py-12 px-4 font-sans text-slate-800 relative overflow-hidden">
      
      {/* --- Dekorasi Garis Atas --- */}
      <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-red-600 via-green-600 to-red-600 shadow-md z-50"></div>

      {/* --- LOGO DI POJOK KIRI --- */}
      <div className="absolute top-6 left-6 z-40 flex items-center gap-3 animate-in fade-in slide-in-from-left duration-700">
        <div className="bg-white p-1.5 rounded-full shadow-lg border-2 border-red-100 overflow-hidden">
           {/* Ganti URL src di bawah ini dengan path logo Anda sendiri. Contoh: src="/logo.png" */}
           <img 
             src="src/assets/image.png" 
             alt="Logo" 
             className="w-8 h-8 sm:w-10 sm:h-10 object-contain" 
           />
        </div>
        <div className="flex flex-col hidden sm:flex">
            <span className="font-serif font-bold text-red-700 text-xl leading-none tracking-wide">GKJ Cakraningratan</span>
            <span className="font-sans font-bold text-green-700 text-sm leading-none tracking-widest">CakraYouth</span>
        </div>
      </div>

      <header className="mb-10 text-center relative z-10">
        <div className="inline-flex items-center justify-center gap-2 mb-2 px-4 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold tracking-wide border border-green-200">
          <Gift size={16} /> Sugeng Natal Keluarga Besar YUDEA
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-red-800 mb-2 drop-shadow-sm font-serif">
          Natal Kelompok <span className="text-green-700">3</span>
        </h1>
        <p className="text-slate-500 font-medium">Putar rodanya, dapatkan doorpize-nya! 🎄</p>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-start relative z-10">
        
        {/* --- Bagian Kiri: Roda --- */}
        <div className="flex flex-col items-center justify-center bg-white p-6 rounded-[2rem] shadow-2xl border-4 border-red-100 relative overflow-hidden">
          {/* Background Hiasan di dalam card */}
          <div className="absolute -top-10 -right-10 text-red-50 opacity-50 pointer-events-none">
             <Snowflake size={150} />
          </div>

          {/* Container Roda */}
          <div className="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px]">
            {/* Pointer */}
            <div className="absolute top-1/2 -right-5 -translate-y-1/2 z-20 w-0 h-0 border-t-[15px] border-t-transparent border-b-[15px] border-b-transparent border-r-[30px] border-r-yellow-500 rotate-180 drop-shadow-xl filter pb-1"></div>

            {/* Roda SVG */}
            <div 
              className="w-full h-full rounded-full overflow-hidden shadow-2xl border-[6px] border-red-800"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning ? 'transform 4s cubic-bezier(0.1, 0.7, 0.1, 1)' : 'none'
              }}
            >
              <svg viewBox="-1 -1 2 2" className="w-full h-full transform -rotate-0">
                {items.length === 0 && (
                  <circle cx="0" cy="0" r="1" fill="#cbd5e1" />
                )}
                {items.length === 1 && (
                  <circle cx="0" cy="0" r="1" fill={items[0].color} />
                )}
                {items.length > 1 && items.map((item, index) => {
                  const startPercent = index / items.length;
                  const endPercent = (index + 1) / items.length;
                  const [startX, startY] = getCoordinatesForPercent(startPercent);
                  const [endX, endY] = getCoordinatesForPercent(endPercent);
                  const largeArcFlag = endPercent - startPercent > 0.5 ? 1 : 0;
                  const pathData = `M 0 0 L ${startX} ${startY} A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;

                  return (
                    <g key={item.id}>
                      <path d={pathData} fill={item.color} stroke="white" strokeWidth="0.015" />
                    </g>
                  );
                })}
              </svg>
            </div>
            
            {/* Overlay Text */}
            <div 
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: isSpinning ? 'transform 4s cubic-bezier(0.1, 0.7, 0.1, 1)' : 'none'
              }}
            >
              {items.map((item, index) => {
                const rotationAngle = (index / items.length) * 360 + (360 / items.length / 2);
                return (
                  <div
                    key={item.id}
                    className="absolute top-1/2 left-1/2 flex items-center justify-end w-[50%] h-[20px] origin-left"
                    style={{
                      transform: `translateY(-50%) rotate(${rotationAngle}deg)`,
                    }}
                  >
                     <span className="mr-8 text-white font-bold text-sm sm:text-base drop-shadow-md truncate max-w-[110px] uppercase tracking-wider font-serif">
                      {item.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tombol Putar */}
          <button
            onClick={spinWheel}
            disabled={isSpinning || items.length < 2}
            className="mt-8 px-10 py-4 bg-green-700 hover:bg-green-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xl font-bold rounded-full shadow-lg border-b-4 border-green-900 transform transition active:scale-95 active:border-b-0 active:mt-[34px] flex items-center gap-2"
          >
            {isSpinning ? (
              <>
                <RotateCw className="animate-spin" /> Sedang Mengundi...
              </>
            ) : (
              <>PUTAR SEKARANG</>
            )}
          </button>
        </div>

        {/* --- Bagian Kanan: Kontrol & Daftar --- */}
        <div className="bg-white p-6 rounded-[2rem] shadow-xl border-t-4 border-t-red-500 flex flex-col h-full max-h-[600px] relative">
          <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-bold flex items-center gap-2 text-slate-800">
              <span className="bg-red-100 text-red-600 p-2 rounded-lg"><Plus size={20}/></span>
              Daftar Hadir Jemaat
            </h2>
          </div>
         
          
          {/* Input Add Manual */}
          <form onSubmit={handleAddItem} className="flex gap-2 mb-2">
            <input
              type="text"
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              placeholder="Tambahkan nama..."
              className="flex-1 px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-red-500 focus:outline-none transition"
              maxLength={25}
            />
            <button
              type="submit"
              disabled={!newItemText.trim() || isSpinning}
              className="bg-red-600 text-white p-3 rounded-xl hover:bg-red-700 disabled:opacity-50 transition shadow-md"
            >
              <Plus />
            </button>
          </form>

          {/* Tombol Import & Export */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {/* Input Import */}
            <div>
              <input 
                type="file" 
                accept=".xlsx, .xls" 
                onChange={handleFileUpload} 
                ref={fileInputRef}
                className="hidden"
              />
              <button 
                onClick={triggerFileUpload}
                disabled={isSpinning}
                className="w-full py-2.5 px-4 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm font-bold hover:bg-green-100 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FileSpreadsheet size={18} /> Import Excel
              </button>
            </div>

            {/* Tombol Export */}
            <button 
              onClick={handleExportExcel}
              disabled={isSpinning || items.length === 0}
              className="w-full py-2.5 px-4 bg-blue-50 text-blue-700 border border-blue-200 rounded-xl text-sm font-bold hover:bg-blue-100 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={18} /> Save Excel
            </button>
          </div>

          {/* List Item */}
          <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
            {items.length === 0 ? (
              <div className="text-center text-slate-400 py-10 flex flex-col items-center">
                <Snowflake className="mb-2 opacity-50" size={40}/>
                Belum ada peserta. Tambahkan atau import Excel!
              </div>
            ) : (
              items.map((item) => (
                <div 
                  key={item.id} 
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group hover:border-red-200 transition"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-4 h-4 rounded-full shadow-sm border border-black/10" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-slate-700">{item.text}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    disabled={isSpinning}
                    className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition disabled:opacity-30"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
            <span>❄️ Selamat Natal 2025</span>
            <span>Total: {items.length}</span>
          </div>
        </div>
      </main>

      {/* --- Dialog Pemenang --- */}
      {showDialog && winner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 transform scale-100 animate-in zoom-in-95 duration-200 text-center relative overflow-hidden border-4 border-red-100">
            {/* Confetti effect background simple */}
            <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-red-500 via-green-500 to-yellow-500"></div>
            
            <div className="mx-auto w-24 h-24 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-6 shadow-inner border-4 border-yellow-50">
              <Gift size={48} />
            </div>
            
            <h2 className="text-3xl font-black text-slate-800 mb-2 font-serif">Selamat!</h2>
            <p className="text-slate-500 mb-6">Pemenang terpilih adalah:</p>
            
            <div 
              className="text-2xl font-bold text-white py-5 px-6 rounded-2xl shadow-lg mb-8 transform rotate-1 border-2 border-white/20"
              style={{ backgroundColor: winner.color }}
            >
              {winner.text}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleDialogOk}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition"
              >
                <Check size={18} /> Tutup
              </button>
              <button
                onClick={handleDialogRemove}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-red-100 text-red-600 font-bold rounded-xl hover:bg-red-200 transition"
              >
                <Trash2 size={18} /> Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}