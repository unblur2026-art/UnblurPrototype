import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import Sidebar from './Sidebar';
import HeroSection from './HeroSection';
import ChatInputBar from './ChatInputBar';
import RobotMascot from './RobotMascot';
import Background3D from './Background3D';
import ResourceHub from './ResourceHub';
import MyNotes from './MyNotes';
import NoteEditor from './NoteEditor';
import ResourceDetail from './ResourceDetail';
import ResourceSubDetail from './ResourceSubDetail';
import News from './News';
import ArchitectureCanvas from './ArchitectureCanvas';
import LearningPathBuilder from './LearningPathBuilder';
import Explorer from './Explorer';
import Profile from './Profile';
import EditProfile from './EditProfile';
import GeneralSettings from './GeneralSettings';
import SecuritySettings from './SecuritySettings';
import NotificationSettings from './NotificationSettings';
import TechCommunity from './TechCommunity';

const MainLayout = () => {
  const [currentView, setCurrentView] = useState('news');
  const [activeNoteTitle, setActiveNoteTitle] = useState('');
  const [activeResourceTitle, setActiveResourceTitle] = useState('');
  const [activeSubDetailTitle, setActiveSubDetailTitle] = useState('');
  const [isThinking, setIsThinking] = useState(false);

  const enterNoteEditor = (title) => {
    setActiveNoteTitle(title);
    setCurrentView('note-editor');
  };

  const enterResourceDetail = (title) => {
    setActiveResourceTitle(title);
    setCurrentView('resource-detail');
  };

  const enterResourceSubDetail = (title) => {
    setActiveSubDetailTitle(title);
    setCurrentView('resource-sub-detail');
  };

  return (
    <div className="w-full h-full relative flex">
      {/* 3D Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1.5} />
          <Environment preset="city" />
          <Background3D />
          {/* Conditional Robot Mascot based on view */}
          {(currentView === 'home' || currentView === 'vault' || currentView === 'resource-detail' || currentView === 'news' || currentView === 'architecture') && (
            <group position={[3.5, 0, 0]}>
              <RobotMascot isThinking={isThinking} />
            </group>
          )}
        </Canvas>
      </div>

      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      <div className="flex-1 ml-32 flex flex-col items-center relative z-10 pt-32 px-8 pointer-events-auto min-h-screen overflow-y-auto">
        <div className={`w-full flex flex-col items-center ${(currentView === 'news' || currentView === 'architecture' || currentView === 'journey' || currentView === 'explore' || currentView === 'community') ? 'max-w-7xl' : 'max-w-4xl'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
              className="w-full h-full flex flex-col items-center"
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentView === 'home' ? (
                <>
                  <HeroSection />
                </>
              ) : currentView === 'news' ? (
                <News />
              ) : currentView === 'architecture' ? (
                <ArchitectureCanvas />
              ) : currentView === 'journey' ? (
                <LearningPathBuilder />
              ) : currentView === 'vault' ? (
                <ResourceHub onViewChange={setCurrentView} onEnterResourceDetail={enterResourceDetail} />
              ) : currentView === 'resource-detail' ? (
                <ResourceDetail title={activeResourceTitle} onBack={() => setCurrentView('vault')} onEnterSubDetail={enterResourceSubDetail} />
              ) : currentView === 'resource-sub-detail' ? (
                <ResourceSubDetail category={activeResourceTitle} title={activeSubDetailTitle} onBack={() => setCurrentView('resource-detail')} />
              ) : currentView === 'explore' ? (
                <Explorer onViewChange={setCurrentView} />
              ) : currentView === 'community' ? (
                <TechCommunity />
              ) : currentView === 'profile' ? (
                <Profile onViewChange={setCurrentView} />
              ) : currentView === 'edit-profile' ? (
                <EditProfile onBack={() => setCurrentView('profile')} />
              ) : currentView === 'settings-general' ? (
                <GeneralSettings onBack={() => setCurrentView('profile')} />
              ) : currentView === 'settings-security' ? (
                <SecuritySettings onBack={() => setCurrentView('profile')} />
              ) : currentView === 'settings-notifications' ? (
                <NotificationSettings onBack={() => setCurrentView('profile')} />
              ) : currentView === 'my-notes' ? (
                <MyNotes onEnterEditor={enterNoteEditor} />
              ) : currentView === 'note-editor' ? (
                <NoteEditor title={activeNoteTitle} onBack={() => setCurrentView('my-notes')} />
              ) : (
                <div className="text-zinc-500 text-xl font-light mt-20">Coming Soon: {currentView}</div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Chat bar: fixed to the bottom of the viewport — always visible, never overflows */}
      {currentView === 'home' && (
        <div className="fixed bottom-0 left-32 right-0 z-50 flex justify-center pb-8 px-8 pointer-events-none">
          <div className="w-full max-w-6xl pointer-events-auto">
            <ChatInputBar setIsThinking={setIsThinking} onViewChange={setCurrentView} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MainLayout;
