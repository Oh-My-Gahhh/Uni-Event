import { useState } from 'react';
import { Check, Coins, Gift, Lock, Sparkles, Trophy } from 'lucide-react';
import { BADGES, SHOP_ITEMS } from '@/data/mockData';
import { useAppStore } from '@/store/useAppStore';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function RewardsPage() {
  const profile = useAppStore((s) => s.profile);
  const ownedItems = useAppStore((s) => s.ownedItems);
  const unlockedBadges = useAppStore((s) => s.unlockedBadges);
  const buyShopItem = useAppStore((s) => s.buyShopItem);

  const [tab, setTab] = useState<'shop' | 'badges'>('shop');

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-6 sm:p-8 text-white shadow-gold">
        <div>
          <Badge variant="glass" className="mb-2">
            <Gift className="h-3.5 w-3.5 text-yellow-200" /> Spend Coins • Flex Badges
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Rewards & Trophy Room</h1>
          <p className="mt-1.5 text-sm sm:text-base text-amber-50">
            Turn your hard-earned Quest Coins into glowing avatar frames, streak freeze shields, and
            exclusive titles.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white/20 px-5 py-3.5 backdrop-blur-md border border-white/30 shrink-0">
          <Coins className="h-8 w-8 text-yellow-200" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-100">Balance</p>
            <p className="font-display text-3xl font-extrabold">{profile.coins}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <Button
          variant={tab === 'shop' ? 'default' : 'outline'}
          onClick={() => setTab('shop')}
        >
          <Gift className="h-4 w-4" /> Coin Shop
        </Button>
        <Button
          variant={tab === 'badges' ? 'default' : 'outline'}
          onClick={() => setTab('badges')}
        >
          <Trophy className="h-4 w-4" /> Badges ({unlockedBadges.length}/{BADGES.length})
        </Button>
      </div>

      {tab === 'shop' ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SHOP_ITEMS.map((item) => {
            const owned = ownedItems.includes(item.id) && item.category !== 'boost';
            const equipped =
              (item.category === 'frame' && profile.avatarFrame === item.id) ||
              (item.category === 'title' &&
                profile.activeTitle === item.name.replace(/["]/g, '').replace(' Title', ''));

            return (
              <Card key={item.id} className="overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-soft">
                <div className={cn('bg-gradient-to-br p-6 text-white flex items-center justify-between', item.accent)}>
                  <span className="text-4xl">{item.icon}</span>
                  <Badge variant="glass" className="uppercase text-[10px]">{item.category}</Badge>
                </div>
                <div className="flex flex-1 flex-col p-5 space-y-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-brand-900 dark:text-brand-50">{item.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-auto pt-3 flex items-center justify-between">
                    <span className="flex items-center gap-1 text-sm font-extrabold text-amber-600 dark:text-amber-400">
                      <Coins className="h-4 w-4" /> {item.price}
                    </span>
                    <Button
                      size="sm"
                      variant={equipped ? 'emerald' : owned ? 'secondary' : 'gold'}
                      onClick={() => buyShopItem(item.id, item.price, item.category, item.name)}
                    >
                      {equipped ? (
                        <>
                          <Check className="h-4 w-4" /> Equipped
                        </>
                      ) : owned ? (
                        'Equip'
                      ) : (
                        item.category === 'boost' ? 'Buy Shield' : 'Unlock'
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {BADGES.map((b) => {
            const unlocked = unlockedBadges.includes(b.id);
            return (
              <Card
                key={b.id}
                className={cn(
                  'p-5 text-center space-y-3 transition-all',
                  unlocked ? 'border-brand-300 shadow-soft' : 'opacity-65 grayscale'
                )}
              >
                <div
                  className={cn(
                    'mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl text-white shadow-md',
                    b.color
                  )}
                >
                  {unlocked ? b.icon : <Lock className="h-6 w-6" />}
                </div>
                <div>
                  <Badge variant={unlocked ? 'gold' : 'outline'} className="mb-1.5 text-[10px]">
                    {b.rarity}
                  </Badge>
                  <h3 className="font-display text-base font-extrabold text-brand-900 dark:text-brand-50">{b.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                    {b.description}
                  </p>
                </div>
                <p className="text-[11px] font-bold text-brand-600 dark:text-brand-300 flex items-center justify-center gap-1">
                  <Sparkles className="h-3 w-3" /> +{b.xpBonus} XP • {b.requirementText}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
