import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface WheelSegment {
  id: number;
  label: string;
  multiplier: number;
  color: string;
}

const wheelSegments: WheelSegment[] = [
  { id: 0, label: '💎', multiplier: 50, color: 'bg-purple-600' },
  { id: 1, label: '🍀', multiplier: 2, color: 'bg-green-600' },
  { id: 2, label: '⭐', multiplier: 10, color: 'bg-yellow-600' },
  { id: 3, label: '🔥', multiplier: 5, color: 'bg-red-600' },
  { id: 4, label: '🍀', multiplier: 2, color: 'bg-green-600' },
  { id: 5, label: '💰', multiplier: 20, color: 'bg-blue-600' },
  { id: 6, label: '🍀', multiplier: 2, color: 'bg-green-600' },
  { id: 7, label: '⚡', multiplier: 8, color: 'bg-orange-600' },
  { id: 8, label: '🍀', multiplier: 2, color: 'bg-green-600' },
  { id: 9, label: '🎯', multiplier: 15, color: 'bg-pink-600' },
  { id: 10, label: '🍀', multiplier: 2, color: 'bg-green-600' },
  { id: 11, label: '🌟', multiplier: 25, color: 'bg-indigo-600' }
];

export const WheelOfFortune: React.FC = () => {
  const [bet, setBet] = useState(30);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [lastWin, setLastWin] = useState<WheelSegment | null>(null);
  const { user, updateBalance } = useAuth();

  const spinWheel = () => {
    if (!user || user.balance < bet) {
      toast.error('Insufficient balance!');
      return;
    }

    updateBalance(-bet);
    setSpinning(true);
    setLastWin(null);

    // Calculate random rotation (multiple full rotations + random position)
    const spins = 5 + Math.random() * 5; // 5-10 full rotations
    const segmentAngle = 360 / wheelSegments.length;
    const randomSegment = Math.floor(Math.random() * wheelSegments.length);
    const finalRotation = rotation + (spins * 360) + (randomSegment * segmentAngle);
    
    setRotation(finalRotation);

    setTimeout(() => {
      const winningSegment = wheelSegments[randomSegment];
      setLastWin(winningSegment);
      
      const winAmount = bet * winningSegment.multiplier;
      updateBalance(winAmount);
      
      if (winningSegment.multiplier >= 10) {
        toast.success(`🎉 BIG WIN! ${winningSegment.label} ${winningSegment.multiplier}x! Won ${winAmount} coins!`);
      } else {
        toast.success(`🎊 You won ${winAmount} coins! ${winningSegment.label} ${winningSegment.multiplier}x`);
      }
      
      setSpinning(false);
    }, 4000);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto bg-gradient-to-br from-indigo-900 to-purple-900 text-white border-yellow-500">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl text-yellow-400">🎡 Wheel of Fortune</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Wheel Display */}
        <div className="relative flex justify-center items-center">
          {/* Pointer */}
          <div className="absolute top-0 z-10 text-4xl transform -translate-y-2">
            🔻
          </div>
          
          {/* Wheel */}
          <div 
            className={`w-80 h-80 rounded-full border-8 border-yellow-500 relative overflow-hidden transition-transform duration-4000 ease-out ${spinning ? '' : ''}`}
            style={{ 
              transform: `rotate(${rotation}deg)`,
              transitionDuration: spinning ? '4s' : '0s'
            }}
          >
            {wheelSegments.map((segment, index) => {
              const angle = (360 / wheelSegments.length) * index;
              const nextAngle = (360 / wheelSegments.length) * (index + 1);
              
              return (
                <div
                  key={segment.id}
                  className={`absolute w-full h-full ${segment.color} flex items-center justify-center text-2xl font-bold`}
                  style={{
                    clipPath: `polygon(50% 50%, ${50 + 50 * Math.cos((angle - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((angle - 90) * Math.PI / 180)}%, ${50 + 50 * Math.cos((nextAngle - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((nextAngle - 90) * Math.PI / 180)}%)`
                  }}
                >
                  <div className="transform rotate-0">
                    <div className="text-center">
                      <div className="text-3xl">{segment.label}</div>
                      <div className="text-sm">{segment.multiplier}x</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Last Win Display */}
        {lastWin && !spinning && (
          <div className="text-center">
            <Badge className={`text-2xl p-4 ${lastWin.color} text-white`}>
              {lastWin.label} {lastWin.multiplier}x - Won {bet * lastWin.multiplier} coins!
            </Badge>
          </div>
        )}

        {/* Game Controls */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-lg">Your Balance:</span>
            <span className="text-xl font-bold text-yellow-400">{user?.balance} coins</span>
          </div>

          <div className="flex items-center space-x-4">
            <label className="text-lg">Bet Amount:</label>
            <Input
              type="number"
              value={bet}
              onChange={(e) => setBet(Math.max(30, parseInt(e.target.value) || 30))}
              min="30"
              max={user?.balance || 0}
              className="w-32 bg-black/50 border-yellow-500 text-white"
            />
            <span className="text-sm text-gray-300">coins</span>
          </div>

          <Button
            onClick={spinWheel}
            disabled={spinning || !user || user.balance < bet}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold text-xl py-6"
          >
            {spinning ? 'SPINNING...' : `SPIN THE WHEEL (${bet} coins)`}
          </Button>
        </div>

        {/* Paytable */}
        <div className="bg-black/30 p-4 rounded-lg">
          <h3 className="text-lg font-bold mb-2 text-yellow-400">Multipliers:</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">💎</span>
              <span>50x (Jackpot!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🌟</span>
              <span>25x (Mega Win!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">💰</span>
              <span>20x (Big Win!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🎯</span>
              <span>15x (Great!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">⭐</span>
              <span>10x (Nice!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">⚡</span>
              <span>8x (Good!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🔥</span>
              <span>5x (Win!)</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🍀</span>
              <span>2x (Lucky!)</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};