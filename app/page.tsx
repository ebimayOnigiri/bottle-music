"use client";
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import dynamic from 'next/dynamic';

const ReactPlayer: any = dynamic(() => import('react-player').then(mod => mod.default), { 
  ssr: false,
  loading: () => <div style={{ height: '160px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px' }} />
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function App() {
  const [url, setUrl] = useState('');
  const [comment, setComment] = useState('');
  const [receivedSong, setReceivedSong] = useState<{url: string, comment?: string} | null>(null);
  const [loading, setLoading] = useState(false);
  const [showBottle, setShowBottle] = useState(false);
  
  const [historyTab, setHistoryTab] = useState<'none' | 'sent' | 'received'>('none');
  const [sentHistory, setSentHistory] = useState<any[]>([]);
  const [receivedHistory, setReceivedHistory] = useState<any[]>([]);

  useEffect(() => {
    const savedSent = JSON.parse(localStorage.getItem('sent_bottles') || '[]');
    const savedReceived = JSON.parse(localStorage.getItem('received_bottles') || '[]');
    setSentHistory(savedSent);
    setReceivedHistory(savedReceived);
  }, []);

  const castBottle = async () => {
    if (!url.includes('http')) return alert('有効なURLを入れてね！');
    setLoading(true);
    setReceivedSong(null);
    setShowBottle(true);

    try {
      const { data: songs } = await supabase.from('bottles').select('*').eq('is_delivered', false).limit(1);
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (songs && songs.length > 0) {
        const picked = { url: songs[0].url, comment: songs[0].comment };
        setReceivedSong(picked);
        await supabase.from('bottles').update({ is_delivered: true }).eq('id', songs[0].id);
        const newReceived = [{ ...picked, date: new Date().toLocaleString() }, ...receivedHistory];
        setReceivedHistory(newReceived);
        localStorage.setItem('received_bottles', JSON.stringify(newReceived));
      }

      await supabase.from('bottles').insert([{ url: url, comment: comment }]);
      const newSent = [{ url, comment, date: new Date().toLocaleString() }, ...sentHistory];
      setSentHistory(newSent);
      localStorage.setItem('sent_bottles', JSON.stringify(newSent));
      setUrl('');
      setComment('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setShowBottle(false);
    }
  };

  return (
    <div className="night-ocean-bg" style={{ minHeight: '100vh', position: 'relative', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', overflow: 'hidden' }}>
      
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.2)', zIndex: '0' }}></div>

      {/* 📜 履歴ボタン */}
      <div style={{ position: 'absolute', top: '25px', right: '25px', zIndex: '1000', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setHistoryTab(historyTab === 'sent' ? 'none' : 'sent')} style={{ padding: '8px 18px', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.2)', background: historyTab === 'sent' ? '#7FDBFF' : 'rgba(0,0,0,0.3)', color: historyTab === 'sent' ? '#001f3f' : 'white', cursor: 'pointer', fontSize: '0.8rem', backdropFilter: 'blur(10px)', transition: '0.3s' }}>
            📤 流した
          </button>
          <button onClick={() => setHistoryTab(historyTab === 'received' ? 'none' : 'received')} style={{ padding: '8px 18px', borderRadius: '25px', border: '1px solid rgba(255,255,255,0.2)', background: historyTab === 'received' ? '#7FDBFF' : 'rgba(0,0,0,0.3)', color: historyTab === 'received' ? '#001f3f' : 'white', cursor: 'pointer', fontSize: '0.8rem', backdropFilter: 'blur(10px)', transition: '0.3s' }}>
            📩 届いた
          </button>
        </div>
        {historyTab !== 'none' && (
          <div style={{ marginTop: '15px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', padding: '20px', width: '300px', maxHeight: '420px', overflowY: 'auto', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px)', boxShadow: '0 15px 40px rgba(0,0,0,0.6)', animation: 'fadeIn 0.4s' }}>
            <p style={{ fontSize: '0.75rem', color: '#7FDBFF', marginBottom: '15px', fontWeight: 'bold' }}>
              {historyTab === 'sent' ? '自分が流したボトル' : '拾い上げたボトル'}
            </p>
            {(historyTab === 'sent' ? sentHistory : receivedHistory).map((item, i) => (
              <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <div style={{ color: '#888', fontSize: '0.65rem', marginBottom: '4px' }}>{item.date}</div>
                <div style={{ fontSize: '0.8rem', marginBottom: '6px', opacity: 0.9 }}>{item.comment || "..."}</div>
                <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.7rem', textDecoration: 'none', wordBreak: 'break-all' }}>{item.url}</a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🌊 お気に入りのアニメーション付きタイトル */}
      <h1 className="main-title" style={{ fontSize: '2.8rem', marginBottom: '10px', textShadow: '0 0 20px rgba(255,255,255,0.8)', zIndex: '1', fontFamily: '"Georgia", serif', color: '#fff', animation: 'floatTitle 4s ease-in-out infinite' }}>
        Music Bottle
      </h1>

      {/* 💡 ヘルプ機能（統合済み） */}
      <div className="help-container" style={{ position: 'relative', zIndex: '2', marginBottom: '25px' }}>
        <div className="help-icon" style={{ width: '30px', height: '30px', borderRadius: '50%', border: '1px solid rgba(127,219,255,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', color: '#7FDBFF', cursor: 'help', background: 'rgba(127,219,255,0.1)' }}>
          ?
        </div>
        <div className="help-tooltip">
          好きな曲を流すと、代わりに誰かの曲が届きます
        </div>
      </div>
      
      <div style={{ background: 'rgba(255,255,255,0.03)', padding: '30px', borderRadius: '35px', backdropFilter: 'blur(15px)', width: '100%', maxWidth: '400px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.15)', zIndex: '1', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', marginBottom: '50px' }}>
        <input 
          placeholder="URLをペースト..." 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          style={{ width: '100%', padding: '15px', background: 'rgba(0,0,0,0.2)', color: 'white', borderRadius: '15px', marginBottom: '15px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.95rem' }}
        />
        <textarea 
          placeholder="メッセージを添える..." 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          style={{ width: '100%', padding: '15px', background: 'rgba(0,0,0,0.2)', color: 'white', borderRadius: '15px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.1)', height: '100px', resize: 'none', fontSize: '0.9rem', lineHeight: '1.5' }}
        />
        <button onClick={castBottle} disabled={loading} style={{ width: '100%', padding: '15px', background: '#FFDC00', color: '#001f3f', border: 'none', borderRadius: '18px', fontWeight: 'bold', cursor: 'pointer', transition: '0.3s', fontSize: '1.05rem', boxShadow: '0 5px 20px rgba(255,220,0,0.3)' }}>
          {loading ? 'Sending...' : 'ボトルを海へ流す'}
        </button>
      </div>

      {showBottle && <div style={{ position: 'absolute', top: '50%', fontSize: '5rem', animation: 'bottleSink 2.2s ease-in-out forwards', zIndex: '10' }}>🍾</div>}

      {receivedSong && (
        <div style={{ width: '100%', maxWidth: '420px', animation: 'fadeIn 1s', zIndex: '5', position: 'relative' }}>
          <div style={{ background: 'rgba(0,0,0,0.75)', padding: '25px', borderRadius: '30px', border: '1px solid rgba(127,219,255,0.2)', boxShadow: '0 15px 40px rgba(127,219,255,0.15)', backdropFilter: 'blur(10px)' }}>
            <p style={{ color: '#FFDC00', fontSize: '0.8rem', marginBottom: '15px', fontWeight: 'bold' }}>📩 海の向こうからのメッセージ</p>
            
            <p style={{ fontSize: '1.1rem', marginBottom: '25px', fontStyle: 'italic', color: '#f0f0f0', borderLeft: '3px solid #7FDBFF', paddingLeft: '15px' }}>
              {receivedSong.comment || "曲を受け取りました"}
            </p>
            
            {/* 💡 埋め込みUIが出るよう light={true} を適用 */}
            <div style={{ borderRadius: '15px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', background: '#000' }}>
              <ReactPlayer 
                url={receivedSong.url} 
                width="100%" 
                height="200px" 
                controls={true} 
                light={true}
                config={{
                  youtube: {
                    playerVars: { modestbranding: 0, rel: 0, showinfo: 1 }
                  }
                }}
              />
            </div>
            <a href={receivedSong.url} target="_blank" rel="noopener noreferrer" style={{ color: '#7FDBFF', fontSize: '0.7rem', display: 'block', marginTop: '15px', textAlign: 'center', textDecoration: 'none', opacity: 0.6 }}>{receivedSong.url}</a>
          </div>
        </div>
      )}

      <style>{`
        .night-ocean-bg { 
          background: linear-gradient(135deg, #001221, #002244, #004b73, #001221);
          background-size: 600% 600%;
          animation: oceanFlow 18s ease infinite;
        }

        /* 💡 ヘルプのホバーアニメーション */
        .help-container { position: relative; }
        .help-tooltip {
          position: absolute; top: 40px; left: 50%; transform: translateX(-50%);
          background: rgba(0, 0, 0, 0.85); color: white; padding: 10px 15px; border-radius: 10px;
          font-size: 0.8rem; white-space: nowrap; border: 1px solid rgba(127, 219, 255, 0.3);
          opacity: 0; visibility: hidden; transition: 0.3s; pointer-events: none;
        }
        .help-container:hover .help-tooltip { opacity: 1; visibility: visible; top: 45px; }

        @keyframes oceanFlow { 
          0% { background-position: 0% 50%; } 
          50% { background-position: 100% 50%; } 
          100% { background-position: 0% 50%; } 
        }
        
        /* 💡 お気に入りのタイトルアニメーション */
        @keyframes floatTitle {
          0%, 100% { transform: translateY(0) rotate(-1deg); }
          50% { transform: translateY(-10px) rotate(1deg); }
        }
        
        @keyframes bottleSink { 
          0% { transform: translateY(-100px); opacity: 0; } 
          15% { opacity: 1; } 
          100% { transform: translateY(500px) scale(0.4); opacity: 0; } 
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
}