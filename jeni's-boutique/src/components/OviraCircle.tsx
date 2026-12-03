import React, { useState } from 'react';
import { 
  Heart, Flame, Star, Crown, Gem, Camera, Share2, MessageCircle, 
  Plus, Trophy, Award, Lock, ShieldCheck, Sparkles, UserCheck 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FeedPost {
  id: string;
  author: string;
  avatar: string;
  image: string;
  caption: string;
  hashtags: string[];
  likes: number;
  reactions: { heart: number, fire: number, star: number, crown: number, gem: number };
  comments: { user: string, text: string }[];
  isVerifiedBuyer: boolean;
  rating?: number;
}

export default function OviraCircle() {
  // Mock Community Stories (24-hour Snapchat-style)
  const [stories, setStories] = useState([
    { id: '1', user: 'Ananya', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80', active: true, outfit: 'Banarasi Silk' },
    { id: '2', user: 'Meera', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80', active: true, outfit: 'Tulle Corset Gown' },
    { id: '3', user: 'Priya', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80', active: false, outfit: 'Organza Saree' },
    { id: '4', user: 'Zara', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80', active: true, outfit: 'Crimson Blazer' }
  ]);

  // Feed Posts
  const [posts, setPosts] = useState<FeedPost[]>([
    {
      id: 'p1',
      author: 'Kiara Sharma',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
      caption: 'Feeling like an absolute queen in the OVIRA COUTURE pure Kanjeevaram Silk! The silver zardozi borders are beyond breathtaking.',
      hashtags: ['#OviraCouture', '#HeritageSaree', '#MuseVibe'],
      likes: 128,
      reactions: { heart: 42, fire: 36, star: 24, crown: 18, gem: 12 },
      comments: [
        { user: 'Sanjana_R', text: 'Stunning look! Perfect drape.' },
        { user: 'Divya_Mehra', text: 'Is this from the Summer Sunset capsule?' }
      ],
      isVerifiedBuyer: true,
      rating: 5
    },
    {
      id: 'p2',
      author: 'Rhea Kapoor',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=600&q=80',
      caption: 'Secured the double-breasted silk blazer for my summit. Perfect tailored shoulders and beautiful champagne satin lining. Flawless!',
      hashtags: ['#PowerDressing', '#ChampagneGold', '#AtelierLook'],
      likes: 94,
      reactions: { heart: 28, fire: 45, star: 12, crown: 15, gem: 9 },
      comments: [
        { user: 'PoojaS', text: 'So professional yet luxurious!' }
      ],
      isVerifiedBuyer: true,
      rating: 5
    }
  ]);

  // Upload New Snap State
  const [newSnapCaption, setNewSnapCaption] = useState('');
  const [newSnapHashtags, setNewSnapHashtags] = useState('');
  const [newSnapImage, setNewSnapImage] = useState<string | null>(null);
  const [newSnapRating, setNewSnapRating] = useState<number>(5);
  const [privacyMode, setPrivacyMode] = useState<'public' | 'friends' | 'private'>('public');

  // Interactive Social & Privacy Sanctuary States
  const [followedUsers, setFollowedUsers] = useState<string[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [memoryNotification, setMemoryNotification] = useState<string | null>(null);

  // Compliment Generator State
  const [complimentUser, setComplimentUser] = useState('');
  const [generatedCompliment, setGeneratedCompliment] = useState('');

  // Story modal state
  const [activeStoryImg, setActiveStoryImg] = useState<string | null>(null);

  // Leaderboard Mock
  const leaderboard = [
    { rank: 1, name: 'Kiara Sharma', points: 2850, badge: 'Fashion Queen 👑' },
    { rank: 2, name: 'Rhea Kapoor', points: 2400, badge: 'Style Diva ✨' },
    { rank: 3, name: 'Ananya Sen', points: 1950, badge: 'Couture Muse ✦' }
  ];

  // Fashion Diary / Collage generator state
  const [showCollage, setShowCollage] = useState(false);
  const diaryOutfits = [
    { name: 'Kanjeevaram Saree', date: 'June 2026', img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=300&q=80' },
    { name: 'Silk Blazer', date: 'May 2026', img: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=300&q=80' },
    { name: 'Tulle Gown', date: 'April 2026', img: 'https://images.unsplash.com/photo-1518049360964-89655f41aa3b?auto=format&fit=crop&w=300&q=80' }
  ];

  // Handle local image selection placeholder
  const handleImageUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setNewSnapImage(event.target.result as string);
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  // Follow User Handler
  const toggleFollowUser = (username: string) => {
    if (followedUsers.includes(username)) {
      setFollowedUsers(prev => prev.filter(u => u !== username));
    } else {
      setFollowedUsers(prev => [...prev, username]);
    }
  };

  // Block User Handler (Privacy Sanctuary)
  const blockUser = (username: string) => {
    setBlockedUsers(prev => [...prev, username]);
  };

  // Delete Post Handler (Privacy Sanctuary)
  const deletePost = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  // Download Memory Lookbook Handler (Privacy Sanctuary)
  const downloadLookbookMemory = (imageSrc: string) => {
    setMemoryNotification("✦ Memory Lookbook saved to offline diary successfully! ✦");
    setTimeout(() => setMemoryNotification(null), 4000);
  };

  // Add Comment Handler
  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, { user: 'You (Valued Patron)', text: text.trim() }]
        };
      }
      return p;
    }));

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  // Submit New Snap
  const handlePublishSnap = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSnapCaption.trim()) return;

    // Use default premium image if none provided
    const imgUrl = newSnapImage || 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80';
    
    const newPost: FeedPost = {
      id: `p_${Date.now()}`,
      author: 'You (Valued Patron)',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80',
      image: imgUrl,
      caption: newSnapCaption,
      hashtags: newSnapHashtags.split(' ').filter(h => h.startsWith('#')),
      likes: 1,
      reactions: { heart: 1, fire: 0, star: 0, crown: 0, gem: 0 },
      comments: [],
      isVerifiedBuyer: true,
      rating: newSnapRating
    };

    setPosts([newPost, ...posts]);
    setNewSnapCaption('');
    setNewSnapHashtags('');
    setNewSnapImage(null);
  };

  // Add Reaction to Post
  const handleReact = (postId: string, type: 'heart' | 'fire' | 'star' | 'crown' | 'gem') => {
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const updatedReactions = { ...p.reactions };
        updatedReactions[type] += 1;
        return { ...p, reactions: updatedReactions, likes: p.likes + 1 };
      }
      return p;
    }));
  };

  // AI Compliment Generator
  const triggerGenerateCompliment = () => {
    const compliments = [
      "Breathtaking! The champagne hues of your outfit beautifully illuminate your olive skin tone. A flawless look!",
      "Majestic look! Your face geometry is highlighted magnificently by those statement chandelier earrings.",
      "An absolute masterclass in luxury! The exquisite drape of your Chanderi weave commands respect.",
      "Pure couture elegance! The tailored line of the shoulders creates an empowering silhouette.",
      "A divine presence. The soft pastel pink and lavender embroidery is tailored perfectly to your aura."
    ];
    const randomIndex = Math.floor(Math.random() * compliments.length);
    setGeneratedCompliment(compliments[randomIndex]);
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 py-4 text-left">
      
      {/* Title Header */}
      <div className="text-center space-y-2 max-w-xl mx-auto">
        <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#D4AF37] block font-bold">
          Le Cercle Social de l'Atelier
        </span>
        <h2 className="font-serif text-3xl font-black text-zinc-900 dark:text-zinc-50">
          Ovira Circle
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light leading-relaxed font-serif">
          Step into our exclusive social community. Share your bespoke outfits, review couture sets, challenge yourself to weekly styling motifs, and receive AI compliments.
        </p>
      </div>

      {/* STORY TRAIL (SNAPCHAT STYLE) */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-widest text-zinc-400 px-1 font-bold">Patron Live Stories (24h)</h3>
        <div className="flex gap-4 overflow-x-auto py-2 pr-2 scrollbar-none">
          {stories.map(st => (
            <div 
              key={st.id} 
              onClick={() => setActiveStoryImg(st.avatar)}
              className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group"
            >
              <div className={`w-14 h-14 rounded-full p-[2.5px] border-2 ${
                st.active ? 'border-amber-500 animate-pulse' : 'border-zinc-300 dark:border-zinc-800'
              } bg-white dark:bg-zinc-900 flex items-center justify-center transition-transform group-hover:scale-105`}>
                <img 
                  src={st.avatar} 
                  alt={st.user} 
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
              <span className="text-[10px] font-mono text-zinc-700 dark:text-zinc-300">{st.user}</span>
            </div>
          ))}
          
          {/* Add story button */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <div className="w-14 h-14 rounded-full border border-dashed border-amber-500/30 flex items-center justify-center bg-amber-500/5 cursor-pointer hover:bg-amber-500/10 transition-colors">
              <Plus className="w-5 h-5 text-amber-500" />
            </div>
            <span className="text-[10px] font-mono text-zinc-400">Add Story</span>
          </div>
        </div>
      </div>

      {/* CORE WORKSPACE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Feed & Snap uploader (Col-span 8) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* CREATE SNAP / REVIEW UPLOADER */}
          <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/30 backdrop-blur-md shadow-md space-y-4">
            <h3 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Camera className="w-4.5 h-4.5 text-amber-500" />
              <span>Publish Fashion Snap & Review</span>
            </h3>

            <form onSubmit={handlePublishSnap} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Caption input */}
                <textarea
                  value={newSnapCaption}
                  onChange={(e) => setNewSnapCaption(e.target.value)}
                  placeholder="Tell the circle about your styling experience or write your verified purchase review..."
                  className="w-full h-24 p-3 bg-zinc-50 dark:bg-zinc-950 text-xs text-zinc-800 dark:text-zinc-200 rounded-2xl border border-zinc-200 dark:border-zinc-850 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  required
                />

                {/* Right col: Image upload preview & settings */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[10.5px] font-mono text-zinc-500 block">Hashtags (#OviraCouture...)</label>
                    
                    {/* Privacy selection */}
                    <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-850">
                      <Lock className="w-3 h-3 text-zinc-400" />
                      <select 
                        value={privacyMode} 
                        onChange={(e) => setPrivacyMode(e.target.value as any)}
                        className="text-[9px] font-mono bg-transparent text-zinc-600 dark:text-zinc-300 focus:outline-none"
                      >
                        <option value="public">Public</option>
                        <option value="friends">Friends Only</option>
                        <option value="private">Private</option>
                      </select>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={newSnapHashtags}
                    onChange={(e) => setNewSnapHashtags(e.target.value)}
                    placeholder="#MuseLook #HeavySaree"
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none"
                  />

                  {/* Rating Selector */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-serif font-black text-zinc-800 dark:text-zinc-350">Outfit Rating:</span>
                    <div className="flex gap-1 text-amber-500">
                      {[1, 2, 3, 4, 5].map(num => (
                        <button
                          type="button"
                          key={num}
                          onClick={() => setNewSnapRating(num)}
                          className="hover:scale-110 cursor-pointer"
                        >
                          <Star className={`w-4.5 h-4.5 ${newSnapRating >= num ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload image slot */}
              <div className="flex items-center justify-between border-t border-zinc-150 dark:border-zinc-850 pt-4">
                <div className="flex items-center gap-3">
                  <label className="px-4 py-2 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer">
                    <span>Upload Outfit Photo</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleImageUploadChange}
                    />
                  </label>

                  {newSnapImage && (
                    <div className="relative w-9 h-9 rounded-lg border border-amber-500/30 overflow-hidden bg-zinc-100">
                      <img src={newSnapImage} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setNewSnapImage(null)}
                        className="absolute inset-0 bg-red-500/40 text-white font-bold text-[8px] uppercase flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-900 font-mono text-xs font-black uppercase rounded-xl tracking-widest hover:opacity-90 transition-all cursor-pointer shadow-md"
                >
                  Publish Snap ✦
                </button>
              </div>
            </form>
          </div>

          {/* SOCIAL SNAP FEED */}
          <div className="space-y-6">
            {/* Memory Notification */}
            <AnimatePresence>
              {memoryNotification && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-emerald-500 text-zinc-950 font-serif font-bold text-xs rounded-2xl text-center shadow-lg border border-emerald-400"
                >
                  {memoryNotification}
                </motion.div>
              )}
            </AnimatePresence>

            {posts.filter(p => !blockedUsers.includes(p.author)).map(p => (
              <div 
                key={p.id}
                className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/10 shadow-lg space-y-4"
              >
                {/* Author row */}
                <div className="flex flex-wrap justify-between items-center gap-4 pb-3 border-b border-zinc-150 dark:border-zinc-850">
                  <div className="flex items-center gap-3">
                    <img src={p.avatar} alt={p.author} className="w-9 h-9 rounded-full object-cover border border-amber-500/20" />
                    <div className="text-left">
                      <h4 className="font-serif font-black text-xs text-zinc-950 dark:text-zinc-50 flex items-center gap-1.5 flex-wrap">
                        <span>{p.author}</span>
                        {p.isVerifiedBuyer && (
                          <span className="px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 text-[8px] font-mono rounded-full font-bold flex items-center gap-0.5">
                            <ShieldCheck className="w-2.5 h-2.5" /> Verified Patron
                          </span>
                        )}
                        {/* Follow Button */}
                        {p.author !== 'You (Valued Patron)' && (
                          <button
                            onClick={() => toggleFollowUser(p.author)}
                            className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                              followedUsers.includes(p.author)
                                ? 'bg-zinc-800 text-zinc-300 dark:bg-zinc-200 dark:text-zinc-800'
                                : 'bg-amber-500 text-zinc-950 hover:opacity-90'
                            }`}
                          >
                            {followedUsers.includes(p.author) ? 'Following ✓' : 'Follow'}
                          </button>
                        )}
                      </h4>
                      <p className="text-[9px] font-mono text-zinc-400">Atelier Patron</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {p.rating && (
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: p.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    )}

                    {/* Privacy/Action controls */}
                    <div className="flex gap-1.5">
                      {p.author === 'You (Valued Patron)' ? (
                        <button
                          onClick={() => deletePost(p.id)}
                          className="px-2 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[9px] font-mono uppercase tracking-wider rounded-lg hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
                        >
                          Delete Post
                        </button>
                      ) : (
                        <button
                          onClick={() => blockUser(p.author)}
                          className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[9px] font-mono uppercase tracking-wider rounded-lg hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
                          title="Hide posts and block user"
                        >
                          Block
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Post body caption */}
                <p className="text-xs text-zinc-800 dark:text-zinc-200 font-serif font-light leading-relaxed text-left">
                  {p.caption}
                </p>

                {/* Image */}
                <div className="rounded-2xl border border-zinc-150 dark:border-zinc-850 overflow-hidden aspect-[4/3] bg-zinc-50 relative group">
                  <img src={p.image} alt="Styling snap" className="w-full h-full object-cover" />
                  <button
                    onClick={() => downloadLookbookMemory(p.image)}
                    className="absolute top-3 right-3 bg-zinc-950/80 hover:bg-amber-500 hover:text-zinc-950 text-white p-2 rounded-xl text-[10px] font-mono uppercase tracking-widest flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-lg"
                  >
                    📥 Save to Diary
                  </button>
                </div>

                {/* Hashtags */}
                <div className="flex flex-wrap gap-2 text-[10px] font-mono text-amber-700 dark:text-amber-450 font-bold">
                  {p.hashtags.map((h, i) => <span key={i}>{h}</span>)}
                </div>

                {/* Premium Reactions Tray (❤️ 🔥 ⭐ 👑 💎) */}
                <div className="border-t border-zinc-150 dark:border-zinc-850 pt-4 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex gap-2.5">
                    <button 
                      onClick={() => handleReact(p.id, 'heart')}
                      className="px-2.5 py-1.5 bg-rose-50 dark:bg-zinc-950 border border-rose-100 dark:border-zinc-800 rounded-xl text-rose-500 text-xs font-mono flex items-center gap-1 cursor-pointer hover:bg-rose-100"
                    >
                      <Heart className="w-3.5 h-3.5 fill-current" /> {p.reactions.heart}
                    </button>
                    <button 
                      onClick={() => handleReact(p.id, 'fire')}
                      className="px-2.5 py-1.5 bg-orange-50 dark:bg-zinc-950 border border-orange-100 dark:border-zinc-800 rounded-xl text-orange-500 text-xs font-mono flex items-center gap-1 cursor-pointer hover:bg-orange-100"
                    >
                      <Flame className="w-3.5 h-3.5 fill-current" /> {p.reactions.fire}
                    </button>
                    <button 
                      onClick={() => handleReact(p.id, 'star')}
                      className="px-2.5 py-1.5 bg-amber-50 dark:bg-zinc-950 border border-amber-100 dark:border-zinc-800 rounded-xl text-amber-500 text-xs font-mono flex items-center gap-1 cursor-pointer hover:bg-amber-100"
                    >
                      <Star className="w-3.5 h-3.5 fill-current" /> {p.reactions.star}
                    </button>
                    <button 
                      onClick={() => handleReact(p.id, 'crown')}
                      className="px-2.5 py-1.5 bg-purple-50 dark:bg-zinc-950 border border-purple-100 dark:border-zinc-800 rounded-xl text-purple-500 text-xs font-mono flex items-center gap-1 cursor-pointer hover:bg-purple-100"
                    >
                      <Crown className="w-3.5 h-3.5 fill-current" /> {p.reactions.crown}
                    </button>
                    <button 
                      onClick={() => handleReact(p.id, 'gem')}
                      className="px-2.5 py-1.5 bg-emerald-50 dark:bg-zinc-950 border border-emerald-100 dark:border-zinc-800 rounded-xl text-emerald-600 text-xs font-mono flex items-center gap-1 cursor-pointer hover:bg-emerald-100"
                    >
                      <Gem className="w-3.5 h-3.5 fill-current" /> {p.reactions.gem}
                    </button>
                  </div>

                  <button 
                    onClick={() => downloadLookbookMemory(p.image)}
                    className="text-[10px] font-mono text-zinc-400 hover:text-amber-500 flex items-center gap-1 cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" /> Download lookbook
                  </button>
                </div>

                {/* Comments box */}
                <div className="bg-[#FAF9F6] dark:bg-zinc-950 p-4 rounded-2xl space-y-2.5 text-xs text-left">
                  <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-400 block font-bold">Comments ({p.comments.length})</span>
                  {p.comments.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                      {p.comments.map((c, i) => (
                        <div key={i} className="leading-relaxed font-serif font-light text-zinc-700 dark:text-zinc-350 border-b border-zinc-100 dark:border-zinc-900 pb-1 last:border-none">
                          <span><strong className="font-mono text-[10.5px] text-zinc-900 dark:text-zinc-200">{c.user}:</strong> {c.text}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Comment input form */}
                  <div className="flex gap-2 pt-2 border-t border-zinc-150 dark:border-zinc-900">
                    <input
                      type="text"
                      value={commentInputs[p.id] || ''}
                      onChange={(e) => setCommentInputs(prev => ({ ...prev, [p.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddComment(p.id);
                      }}
                      placeholder="Write a charming comment..."
                      className="flex-1 px-3 py-1.5 bg-white dark:bg-zinc-900 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                    <button
                      onClick={() => handleAddComment(p.id)}
                      className="px-3.5 py-1.5 bg-zinc-900 text-white dark:bg-amber-500 dark:text-zinc-950 rounded-lg font-mono text-[10px] font-bold uppercase cursor-pointer"
                    >
                      Post
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>

        {/* RIGHT COLUMN: Challenges, AI Compliment Generator, Leaderboard, Diary (Col-span 4) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* FASHION CHALLENGES */}
          <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-gradient-to-br from-amber-500/10 to-transparent shadow-md space-y-4 text-left">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h4 className="font-serif font-black text-sm text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Weekly Fashion Challenge
              </h4>
            </div>

            <div className="space-y-2">
              <span className="text-[9px] font-mono uppercase bg-amber-500 text-zinc-950 px-2 py-0.5 rounded font-black tracking-widest">ACTIVE CHALLENGE</span>
              <h5 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug">
                Theme: "L'Harmonie de l'Or" (Sunset Gold)
              </h5>
              <p className="text-[11px] text-zinc-550 leading-relaxed font-serif font-light">
                Upload a snap wearing any champagne gold or rose gold outfit. Top voted look earns the <strong>Fashion Queen Badge</strong> and <strong>150 style points</strong>.
              </p>
            </div>

            <div className="p-3 bg-white dark:bg-zinc-900 rounded-2xl border border-amber-500/10 text-[10px] font-mono text-zinc-500 flex justify-between items-center">
              <span>Time Remaining:</span>
              <span className="font-bold text-rose-500">3d : 12h : 44m</span>
            </div>
          </div>

          {/* AI COMPLIMENT GENERATOR */}
          <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/40 shadow-md space-y-4 text-left">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-amber-500" />
              <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                AI Compliment Generator
              </h4>
            </div>

            <p className="text-[11px] text-zinc-500 leading-normal">
              Need a stunning caption or an exquisite critique of your looking? Enter your name to generate a tailored luxury compliment.
            </p>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Enter Patron Name..."
                value={complimentUser}
                onChange={(e) => setComplimentUser(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-950 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none"
              />
              <button
                onClick={triggerGenerateCompliment}
                className="w-full py-2 bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-mono text-[10px] font-bold uppercase rounded-xl hover:opacity-90 cursor-pointer"
              >
                Generate Compliment ✦
              </button>
            </div>

            <AnimatePresence>
              {generatedCompliment && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-3.5 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-xs text-zinc-800 dark:text-amber-200 font-serif leading-relaxed italic"
                >
                  "{generatedCompliment}"
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* STYLE LEADERBOARD */}
          <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/40 shadow-md space-y-4 text-left">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500 animate-pulse" />
              <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                Style Leaderboard
              </h4>
            </div>

            <div className="space-y-2.5">
              {leaderboard.map(ld => (
                <div 
                  key={ld.rank}
                  className="p-3 bg-[#FAF9F6] dark:bg-zinc-950/60 rounded-2xl border border-zinc-150 dark:border-zinc-900 flex justify-between items-center text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-black text-amber-600 dark:text-amber-450">#{ld.rank}</span>
                    <span className="font-serif text-zinc-900 dark:text-zinc-200">{ld.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-[10px] block text-zinc-400">{ld.points} pts</span>
                    <span className="text-[10px] text-amber-600 font-bold block">{ld.badge}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* FASHION DIARY & COLLAGE CREATOR */}
          <div className="p-6 rounded-3xl border border-zinc-200 dark:border-zinc-850 bg-white dark:bg-zinc-900/40 shadow-md space-y-4 text-left">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4.5 h-4.5 text-rose-500" />
              <h4 className="font-serif font-bold text-sm text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                My Fashion Memory Diary
              </h4>
            </div>

            <p className="text-[11px] text-zinc-500 leading-normal">
              Record memories of your purchased outfits. Stitch them into an automated aesthetic lookbook collage.
            </p>

            <button
              onClick={() => setShowCollage(!showCollage)}
              className="w-full py-2 bg-zinc-950 text-white dark:bg-amber-500 dark:text-zinc-950 font-mono text-[10px] font-black uppercase rounded-xl tracking-widest hover:opacity-90 cursor-pointer shadow-md"
            >
              {showCollage ? 'Hide Fashion Lookbook' : '✦ Generate Auto-Collage ✦'}
            </button>

            <AnimatePresence>
              {showCollage && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden space-y-3 pt-2"
                >
                  <div className="grid grid-cols-3 gap-2 bg-zinc-50 dark:bg-zinc-950 p-2 rounded-2xl border border-zinc-200 dark:border-zinc-850">
                    {diaryOutfits.map((dr, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl overflow-hidden bg-zinc-100 border border-amber-500/10">
                        <img src={dr.img} alt={dr.name} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/70 to-transparent flex flex-col justify-end p-1 text-[8px] text-white font-mono leading-none">
                          <span className="truncate block">{dr.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <span className="text-[9px] font-mono text-zinc-400 text-center block uppercase tracking-wider">Generated Collage (Save as Memory)</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

      </div>

      {/* Story expanded modal overlay */}
      <AnimatePresence>
        {activeStoryImg && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveStoryImg(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
          >
            <div className="max-w-md w-full relative">
              <img src={activeStoryImg} alt="Story Expanded" className="w-full rounded-2xl object-cover aspect-[9/16] shadow-2xl border border-amber-500/30" />
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full border border-amber-500/20 overflow-hidden bg-white">
                  <img src={activeStoryImg} alt="Author" className="w-full h-full object-cover" />
                </div>
                <span className="font-serif font-black text-sm text-white">Active Story</span>
              </div>
              <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-mono text-zinc-400">Click anywhere to close</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
