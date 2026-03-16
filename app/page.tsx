"use client";

import React, { useState, useEffect } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton } from '@mui/material';

type OrderType = 'NORMAL' | 'VIP';
type OrderStatus = 'PENDING' | 'COOKING' | 'COMPLETED';

interface Order {
  id: number;
  type: OrderType;
  status: OrderStatus;
}

interface Bot {
  id: number;
  status: 'IDLE' | 'BUSY';
  currentOrderId: number | null;
  timeoutId?: NodeJS.Timeout;
}

export default function McdBotAssessment() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [bots, setBots] = useState<Bot[]>([]);
  const [orderCount, setOrderCount] = useState(1);
  const [botCount, setBotCount] = useState(1);

  const handleAddOrder = (type: OrderType) => {
    const newOrder: Order = { id: orderCount, type, status: 'PENDING' };
    setOrderCount(prev => prev + 1);

    setOrders(prev => {
      if (type === 'NORMAL') return [...prev, newOrder];
      const lastVipIndex = prev.findLastIndex(o => o.type === 'VIP' && o.status === 'PENDING');
      const updated = [...prev];
      updated.splice(lastVipIndex + 1, 0, newOrder);
      return updated;
    });
  };

  const addBot = () => {
    const newBot: Bot = { id: botCount, status: 'IDLE', currentOrderId: null };
    setBots(prev => [...prev, newBot]);
    setBotCount(prev => prev + 1);
  };

  const removeBot = () => {
    setBots(prev => {
      if (prev.length === 0) return prev;
      const botToRemove = prev[prev.length - 1];

      if (botToRemove.status === 'BUSY' && botToRemove.currentOrderId) {
        if (botToRemove.timeoutId) clearTimeout(botToRemove.timeoutId);
        const oId = botToRemove.currentOrderId;
        setOrders(all => all.map(o => o.id === oId ? { ...o, status: 'PENDING' } : o));
      }
      return prev.slice(0, -1);
    });
  };

  useEffect(() => {
    const idleBot = bots.find(b => b.status === 'IDLE');
    const nextOrder = orders.find(o => o.status === 'PENDING');
    if (idleBot && nextOrder) {
      startCooking(idleBot.id, nextOrder.id);
    }
  }, [orders, bots]);

  const startCooking = (botId: number, orderId: number) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'COOKING' } : o));
    const tId = setTimeout(() => {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'COMPLETED' } : o));
      setBots(prev => prev.map(b => b.id === botId ? { ...b, status: 'IDLE', currentOrderId: null, timeoutId: undefined } : b));
    }, 10000);
    setBots(prev => prev.map(b => b.id === botId ? { ...b, status: 'BUSY', currentOrderId: orderId, timeoutId: tId } : b));
  };
  const removeOrder = (orderId: number) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
  
    setBots(prevBots => prevBots.map(bot => {
      if (bot.currentOrderId === orderId) {
        if (bot.timeoutId) clearTimeout(bot.timeoutId);
        return { ...bot, status: 'IDLE', currentOrderId: null, timeoutId: undefined };
      }
      return bot;
    }));
  };
  return (
    <main className="p-4 md:p-8 max-w-7xl mx-auto bg-gray-50 min-h-screen font-sans">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-black text-red-600 tracking-tight">ASSESSTMENT BOT CONTROLLER</h1>
        <p className="text-gray-500 font-medium italic">Automation Prototype</p>
      </header>

      <div className="sticky top-4 z-10 flex flex-wrap justify-center gap-3 mb-8 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-gray-200">
        <button onClick={() => handleAddOrder('NORMAL')} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 shadow-sm">
          + Normal Order
        </button>
        <button onClick={() => handleAddOrder('VIP')} className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 shadow-sm">
          + VIP Order
        </button>
        <button onClick={addBot} className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 shadow-sm">
          + Add Bot
        </button>
        <button onClick={removeBot} className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95 shadow-sm">
          - Remove Bot
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
        
<div className="flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
  <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
    <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">Pending Queue</h2>
    <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2.5 py-1 rounded-full">
      {orders.filter(o => o.status !== 'COMPLETED').length}
    </span>
  </div>
  <div className="flex-1 overflow-y-auto p-2">
    <table className="w-full text-left border-collapse">
      <thead className="sticky top-0 bg-white shadow-sm z-[1]">
        <tr className="text-[10px] text-gray-400 uppercase border-b">
          <th className="p-2">ID</th>
          <th className="p-2">Type / Status</th>
          <th className="p-2 text-right">Action</th>
        </tr>
      </thead>
      <tbody>
        {orders.filter(o => o.status !== 'COMPLETED').map(o => (
          <tr key={o.id} className={`border-b last:border-0 hover:bg-gray-50 transition-colors ${o.status === 'COOKING' ? 'bg-blue-50/20' : ''}`}>
            <td className="p-3 font-mono font-bold text-gray-700">{String(o.id).padStart(4, '0')}</td>
            <td className="p-3">
              <div className="flex flex-row items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold border whitespace-nowrap ${
                  o.type === 'VIP' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-blue-100 text-blue-700 border-blue-200'
                }`}>
                  {o.type}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold shadow-sm border whitespace-nowrap transition-all ${
                  o.status === 'COOKING' 
                    ? 'bg-orange-500 text-white border-orange-600 animate-pulse shadow-orange-200' 
                    : 'bg-slate-100 text-slate-600 border-slate-200' 
                }`}>
                  {o.status === 'COOKING' ? 'Processing' : 'In Queue'}
                </span>
              </div>
            </td>
            <td className="p-3 text-right">
              <IconButton 
                size="small"
                onClick={() => removeOrder(o.id)}
                sx={{ 
                  color: '#94a3b8',
                  '&:hover': { backgroundColor: '#fff1f2', color: '#f43f5e' } 
                }}
              >
                <DeleteIcon fontSize="inherit" style={{ fontSize: '18px' }} />
              </IconButton>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

        <div className="flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">Bot Station</h2>
            <span className="bg-gray-200 text-gray-700 text-xs font-bold px-2.5 py-1 rounded-full">{bots.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {bots.map(b => (
              <div key={b.id} className={`p-4 rounded-xl border-2 transition-all ${b.status === 'BUSY' ? 'border-emerald-200 bg-emerald-50/30' : 'border-gray-100 bg-gray-50/50'}`}>
                <div className="flex justify-between items-center mb-3">
                  <span className="font-black text-gray-700 uppercase text-xs">Bot {String(b.id).padStart(2, '0')}</span>
                  <span className={`text-[9px] px-2 py-1 rounded-md font-bold uppercase ${b.status === 'BUSY' ? 'bg-emerald-500 text-white animate-pulse'  : 'bg-gray-300 text-gray-500'}`}>
                    {b.status}
                  </span>
                </div>
                {b.status === 'BUSY' ? (
                  <div className="space-y-2">
                  <div className="flex justify-between text-[10px] text-emerald-700 font-bold uppercase">
                    <span>Cooking Order {String(b.currentOrderId).padStart(4, '0')}</span>
                    <span>10s</span>
                  </div>
                  <div className="w-full bg-emerald-200/50 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full animate-[progress_10s_linear_infinite]"></div>
                  </div>
                </div>
                ) : <p className="text-[11px] text-gray-400 italic">Standby Mode</p>}
              </div>
            ))}
          </div>
        </div>

<div className="flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
  <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
    <h2 className="font-bold text-gray-700 uppercase tracking-wider text-sm">Completed</h2>
    <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full">
      {orders.filter(o => o.status === 'COMPLETED').length}
    </span>
  </div>
  <div className="flex-1 overflow-y-auto p-2">
    <table className="w-full text-left border-collapse">
      <thead className="sticky top-0 bg-white shadow-sm z-[1]">
        <tr className="text-[10px] text-gray-400 uppercase border-b">
          <th className="p-2">ID</th>
          <th className="p-2">Type / Status</th>
          <th className="p-2 text-right">Action</th>
        </tr>
      </thead>
      <tbody>
        {[...orders].filter(o => o.status === 'COMPLETED').reverse().map(o => (
          <tr key={o.id} className="border-b last:border-0 hover:bg-emerald-50/30 transition-colors">
            <td className="p-3 font-mono font-bold text-gray-600">
              {String(o.id).padStart(4, '0')}
            </td>
            <td className="p-3">
              <div className="flex flex-row items-center gap-2">
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold border ${
                  o.type === 'VIP' ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-blue-100 text-blue-700 border-blue-200'
                }`}>
                  {o.type}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 shadow-sm whitespace-nowrap">
                  COMPLETED
                </span>
              </div>
            </td>
            <td className="p-3 text-right">
              <IconButton 
                size="small"
                onClick={() => removeOrder(o.id)}
                sx={{ 
                  color: '#94a3b8',
                  '&:hover': { backgroundColor: '#fff1f2', color: '#f43f5e' } 
                }}
              >
                <DeleteIcon fontSize="inherit" style={{ fontSize: '18px' }} />
              </IconButton>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    {orders.filter(o => o.status === 'COMPLETED').length === 0 && (
      <div className="text-center py-10 text-gray-400 text-sm italic">
        Waiting for first serve...
      </div>
    )}
  </div>
</div>
      </div>

      <style jsx>{`
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </main>
  );
}