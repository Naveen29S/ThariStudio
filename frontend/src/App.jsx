import React, { useEffect, useState, useCallback } from 'react';
import {
  Scissors,
  Sparkles,
  Ruler,
  ShieldCheck,
  UserCheck,
  Plus,
  ChevronDown,
  Award,
  RotateCcw,
} from 'lucide-react';
import { api } from './api';
import AuthModal from './components/AuthModal';
import AvatarStudio from './components/AvatarStudio';
import MeasurementPassport from './components/MeasurementPassport';
import CreateRequestModal from './components/CreateRequestModal';
import CustomerOrdersAndVault from './components/CustomerOrdersAndVault';
import TailorFeed from './components/TailorFeed';
import KarigarTechPackModal from './components/KarigarTechPackModal';
import StageGateQualityModal from './components/StageGateQualityModal';

function ThariLogoMark({ size = 'md' }) {
  const cls =
    size === 'lg'
      ? 'w-16 h-16'
      : size === 'sm'
      ? 'w-6 h-6'
      : 'w-11 h-11';
  return (
    <img
      src="/logo-mark.png"
      alt="தறி Studio Logo"
      className={`${cls} rounded-full object-contain shrink-0 bg-[#FAF7F2] ring-1 ring-[#E4E1D8] shadow-sm`}
    />
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [customerTab, setCustomerTab] = useState('avatar');
  const [avatarProfile, setAvatarProfile] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loyalty, setLoyalty] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [initialLook, setInitialLook] = useState(null);
  const [techPackOrder, setTechPackOrder] = useState(null);
  const [stageGateOrder, setStageGateOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  const loadWorkspaceData = useCallback(async (user) => {
    if (!user) return;
    try {
      if (user.role === 'customer') {
        const [av, ms, ords, loy] = await Promise.all([
          api.getAvatar(user.id),
          api.getMeasurements(user.id),
          api.getOrders({ customer_id: user.id }),
          api.getLoyaltyVault(user.id),
        ]);
        setAvatarProfile(av);
        setMeasurements(ms);
        setOrders(ords);
        setLoyalty(loy);
      } else {
        const ords = await api.getOrders({ viewer_tailor_id: user.id });
        setOrders(ords);
      }
    } catch (err) {
      console.error('Failed loading workspace:', err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const allUsers = await api.getUsers();
        setUsers(allUsers);
        if (allUsers.length > 0) {
          setCurrentUser(allUsers[0]);
          await loadWorkspaceData(allUsers[0]);
        }
      } catch (err) {
        console.error('Bootstrap error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [loadWorkspaceData]);

  const handleSelectUser = async (user) => {
    setCurrentUser(user);
    setShowAuthModal(false);
    const refreshedUsers = await api.getUsers();
    setUsers(refreshedUsers);
    await loadWorkspaceData(user);
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await api.resetDemo();
      const allUsers = await api.getUsers();
      setUsers(allUsers);
      const nextUser = allUsers.find((u) => u.role === currentUser?.role) || allUsers[0];
      setCurrentUser(nextUser);
      await loadWorkspaceData(nextUser);
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] text-[#121316]">
        <div className="text-center space-y-3">
          <div className="mx-auto w-fit animate-pulse">
            <ThariLogoMark size="lg" />
          </div>
          <p className="font-display text-2xl font-bold text-[#16181D]">
            Loading தறி Studio...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#121316]">
      {/* Architectural Editorial Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <ThariLogoMark />
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-2xl font-bold text-[#121316] leading-none">
                  தறி Studio
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#F1EFE9] text-[#6A1B2E] border border-[#E4E1D8]">
                  Bespoke Atelier
                </span>
              </div>
              <p className="hidden sm:block text-[11px] font-semibold text-[#52565E] mt-0.5">
                Avatar Fit Studio • Karigar Tech-Pack • OpenCV Stage-Gate Escrow
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleResetDemo}
              disabled={resetting}
              title="Reset seeded hackathon demo data"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E4E1D8] bg-white hover:bg-[#F1EFE9] text-[#52565E] hover:text-[#121316] text-xs font-bold transition"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
              Reset Demo
            </button>

            {currentUser?.role === 'customer' && (
              <button
                onClick={() => {
                  setInitialLook(null);
                  setShowCreateModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#6A1B2E] hover:bg-[#541423] text-white text-xs font-bold transition shadow-sm"
              >
                <Plus className="w-4 h-4" /> New Stitch Request
              </button>
            )}

            {currentUser && (
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg bg-[#F7F6F2] hover:bg-[#F1EFE9] border border-[#E4E1D8] text-xs font-bold text-[#121316] transition"
              >
                <span
                  className={`w-7 h-7 rounded-md flex items-center justify-center ${
                    currentUser.role === 'customer'
                      ? 'bg-[#6A1B2E] text-white'
                      : 'bg-[#165B49] text-white'
                  }`}
                >
                  {currentUser.role === 'customer' ? (
                    <UserCheck className="w-3.5 h-3.5" />
                  ) : (
                    <Scissors className="w-3.5 h-3.5" />
                  )}
                </span>
                <div className="text-left leading-tight">
                  <div className="font-bold text-[#121316]">{currentUser.name}</div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#52565E]">
                    {currentUser.role === 'customer' ? 'Customer' : 'Verified Tailor'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#52565E]" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7">
        {currentUser?.role === 'customer' ? (
          <div className="space-y-6">
            {/* Customer Tab Bar */}
            <div className="bg-white rounded-xl border border-[#E4E1D8] p-1.5 shadow-card flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1">
                {[
                  { id: 'avatar', label: 'Avatar & Body Studio', icon: Sparkles },
                  { id: 'passport', label: 'Manual Fit Passport', icon: Ruler },
                  {
                    id: 'orders',
                    label: `Orders & Loyalty Vault (${orders.length})`,
                    icon: ShieldCheck,
                  },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = customerTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setCustomerTab(t.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition ${
                        active
                          ? 'bg-[#16181D] text-white'
                          : 'text-[#52565E] hover:text-[#121316] hover:bg-[#F7F6F2]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F7F6F2] border border-[#E4E1D8] text-xs font-bold">
                <Award className="w-3.5 h-3.5 text-[#9C7A3C]" />
                <span className="text-[#52565E]">Loyalty Credits:</span>
                <span className="font-display text-base text-[#6A1B2E] tabular-nums">
                  ₹{loyalty?.loyalty_credits ?? currentUser.loyalty_credits}
                </span>
              </div>
            </div>

            {customerTab === 'avatar' && (
              <AvatarStudio
                user={currentUser}
                avatarProfile={avatarProfile}
                onProfileUpdated={setAvatarProfile}
                onCreateRequest={(look) => {
                  setInitialLook(look);
                  setShowCreateModal(true);
                }}
              />
            )}

            {customerTab === 'passport' && (
              <MeasurementPassport
                user={currentUser}
                measurements={measurements}
                onRefresh={() => loadWorkspaceData(currentUser)}
              />
            )}

            {customerTab === 'orders' && (
              <CustomerOrdersAndVault
                orders={orders}
                loyalty={loyalty}
                onOpenTechPack={setTechPackOrder}
                onOpenCreate={() => {
                  setInitialLook(null);
                  setShowCreateModal(true);
                }}
              />
            )}
          </div>
        ) : (
          currentUser && (
            <TailorFeed
              user={currentUser}
              orders={orders}
              onOrderUpdated={() => loadWorkspaceData(currentUser)}
              onOpenTechPack={setTechPackOrder}
              onOpenStageGate={setStageGateOrder}
            />
          )
        )}
      </main>

      {/* Clean Corporate Footer */}
      <footer className="border-t border-[#E4E1D8] bg-white py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#52565E]">
          <span className="inline-flex items-center gap-2 font-display text-base text-[#121316]">
            <ThariLogoMark size="sm" />
            தறி Studio
          </span>
          <span>
            Tailor-Procured Materials • Parametric Karigar Tech-Pack • OpenCV 3-Gate Quality Escrow
          </span>
        </div>
      </footer>

      {showAuthModal && (
        <AuthModal
          users={users}
          currentUser={currentUser}
          onSelectUser={handleSelectUser}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {showCreateModal && currentUser && (
        <CreateRequestModal
          user={currentUser}
          avatarProfile={avatarProfile}
          measurements={measurements}
          initialLook={initialLook}
          onClose={() => setShowCreateModal(false)}
          onCreated={async () => {
            setShowCreateModal(false);
            await loadWorkspaceData(currentUser);
            setCustomerTab('orders');
          }}
        />
      )}

      {techPackOrder && (
        <KarigarTechPackModal
          order={techPackOrder}
          onClose={() => setTechPackOrder(null)}
        />
      )}

      {stageGateOrder && (
        <StageGateQualityModal
          order={stageGateOrder}
          onClose={() => setStageGateOrder(null)}
          onGateVerified={async (updatedOrder) => {
            setStageGateOrder(updatedOrder);
            await loadWorkspaceData(currentUser);
          }}
        />
      )}
    </div>
  );
}
