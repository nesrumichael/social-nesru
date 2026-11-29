
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Home, Search, Users, Bell, LogOut, Heart,
  MessageCircle, Share2, UserCircle, Send,
  Languages, MessageSquare, Shield, Check, Upload
} from 'lucide-react';
import './style.css';

// const API =
  import.meta.env.VITE_API_URL ||
  'https://social-nesru-production-678a6d1e.up.railway.app/api';
const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const [lang, setLang] = useState('en');
  const [posts, setPosts] = useState([]);
  const [body, setBody] = useState('');
  const [img, setImg] = useState('');
  const [file, setFile] = useState(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [tab, setTab] = useState('home');
  const [notice, setNotice] = useState('');
  const [authMode, setAuthMode] = useState('login');

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: ''
  });

  const [comment, setComment] = useState({});
  const [requests, setRequests] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [chatUser, setChatUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [reports, setReports] = useState([]);

  const tr = (en, om) => lang === 'en' ? en : om;

  const headers = () => ({
    Authorization: `Bearer ${token}`
  });

  async function api(path, opts = {}) {
    const h = {
      ...headers(),
      ...(opts.headers || {})
    };

    if (!(opts.body instanceof FormData)) {
      h['Content-Type'] = 'application/json';
    }

    let response;

    try {
      response = await fetch(API + path, {
        ...opts,
        headers: h
      });
    } catch {
      throw new Error(
        'Cannot connect to server. Check your backend URL.'
      );
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `Request failed: ${response.status}`);
    }

    return data;
  }

  async function load() {
    try {
      const [me, p] = await Promise.all([
        api('/users/me'),
        api('/posts')
      ]);

      setUser(me);
      localStorage.setItem('user', JSON.stringify(me));
      setPosts(Array.isArray(p) ? p : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  useEffect(() => {
    if (token) load();
  }, [token]);

  async function submitAuth(e) {
    e.preventDefault();

    try {
      const payload = authMode === 'register'
        ? form
        : {
            email: form.email,
            password: form.password
          };

      const data = await api('/auth/' + authMode, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!data.token || !data.user) {
        throw new Error('Invalid server response.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      setNotice('Welcome to NESRU MICHAEL!');
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function createPost(e) {
    e.preventDefault();

    if (!body.trim() && !img && !file) {
      setNotice('Write something or choose a photo.');
      return;
    }

    try {
      let imageUrl = img;

      if (file) {
        const fd = new FormData();
        fd.append('file', file);

        const uploaded = await api('/media', {
          method: 'POST',
          body: fd
        });

        imageUrl = uploaded.url;
      }

      await api('/posts', {
        method: 'POST',
        body: JSON.stringify({
          body,
          imageUrl
        })
      });

      setBody('');
      setImg('');
      setFile(null);
      await load();
      setNotice('Post published successfully!');
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function like(id) {
    try {
      await api(`/posts/${id}/like`, { method: 'POST' });
      await load();
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function addComment(id) {
    if (!comment[id]?.trim()) return;

    try {
      await api(`/posts/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body: comment[id] })
      });

      setComment(prev => ({ ...prev, [id]: '' }));
      await load();
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function search(e) {
    e?.preventDefault();

    setTab('search');

    try {
      const data = await api(
        '/users/search?q=' + encodeURIComponent(q)
      );

      setResults(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function follow(id) {
    try {
      await api(`/users/${id}/follow`, { method: 'POST' });
      setNotice('Following successfully!');
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function friend(id) {
    try {
      await api(`/friends/${id}/request`, { method: 'POST' });
      setNotice('Friend request sent!');
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function openFriends() {
    setTab('friends');

    try {
      const data = await api('/friends/requests/incoming');
      setRequests(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function acceptFriend(id) {
    try {
      await api(`/friends/${id}/accept`, {
        method: 'POST'
      });

      const data = await api('/friends/requests/incoming');
      setRequests(Array.isArray(data) ? data : []);
      setNotice('Friend request accepted!');
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function openMessages() {
    setTab('messages');

    try {
      const data = await api('/messages/conversations');
      setConversations(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function openChat(u) {
    setChatUser(u);

    try {
      const data = await api('/messages/' + u.id);
      setMessages(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function sendMessage(e) {
    e.preventDefault();

    if (!chatUser || !message.trim()) return;

    try {
      await api('/messages/' + chatUser.id, {
        method: 'POST',
        body: JSON.stringify({ body: message })
      });

      setMessage('');

      const data = await api('/messages/' + chatUser.id);
      setMessages(Array.isArray(data) ? data : []);

      const conversationsData = await api('/messages/conversations');
      setConversations(
        Array.isArray(conversationsData) ? conversationsData : []
      );
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function openAdmin() {
    setTab('admin');

    try {
      const data = await api('/reports/admin');
      setReports(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function updateReport(id, status) {
    try {
      await api('/reports/admin/' + id, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      const data = await api('/reports/admin');
      setReports(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function reportPost(p) {
    const reason = prompt('Report reason / Sababa gabaasaa:');

    if (!reason) return;

    try {
      await api('/reports', {
        method: 'POST',
        body: JSON.stringify({
          reason,
          postId: p.id,
          targetUserId: p.author.id
        })
      });

      setNotice('Report submitted.');
    } catch (e) {
      setNotice(e.message);
    }
  }

  async function editProfile() {
    const bio = prompt('Your bio / Ibsa kee', user?.bio || '');

    if (bio === null) return;

    try {
      await api('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ bio })
      });

      await load();
      setNotice('Profile updated!');
    } catch (e) {
      setNotice(e.message);
    }
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setToken('');
    setUser(null);
    setPosts([]);
    setTab('home');
    setChatUser(null);
  }

  if (!token) {
    return (
      <main className="auth">
        <section className="brand">
          <div className="logo">N</div>
          <h1>NESRU MICHAEL</h1>

          <p>
            {tr(
              'Connect the world. Share your moments.',
              'Addunyaa wal qunnamsiisi. Yeroo kee qoodi.'
            )}
          </p>

          <span>Social Network · Afaan Oromo & English</span>
        </section>

        <form className="authbox" onSubmit={submitAuth}>
          <h2>
            {authMode === 'login'
              ? tr('Welcome back', 'Baga nagaan deebite')
              : tr('Create your account', 'Accountii kee bani')}
          </h2>

          {authMode === 'register' && (
            <>
              <input
                placeholder="Full name / Maqaa guutuu"
                required
                value={form.name}
                onChange={e =>
                  setForm({ ...form, name: e.target.value })
                }
              />

              <input
                placeholder="Username (3–20 letters)"
                required
                value={form.username}
                onChange={e =>
                  setForm({ ...form, username: e.target.value })
                }
              />
            </>
          )}

          <input
            placeholder="Email or username"
            required
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Password (8+ characters)"
            required
            value={form.password}
            onChange={e =>
              setForm({ ...form, password: e.target.value })
            }
          />

          <button className="primary" type="submit">
            {authMode === 'login' ? 'Login' : 'Sign up'}
          </button>

          <p>
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already registered?'}{' '}

            <a
              href="#"
              onClick={e => {
                e.preventDefault();
                setAuthMode(
                  authMode === 'login' ? 'register' : 'login'
                );
                setNotice('');
              }}
            >
              {authMode === 'login' ? 'Sign up' : 'Login'}
            </a>
          </p>

          <small>
            Use a unique password. Public registration is enabled.
          </small>
        </form>

        {notice && <div className="toast">{notice}</div>}
      </main>
    );
  }

  return (
    <>
      <header>
        <div className="wordmark">
          <b>N</b> NESRU MICHAEL
        </div>

        <form className="topsearch" onSubmit={search}>
          <Search size={18} />

          <input
            placeholder={tr('Search people', 'Namoota barbaadi')}
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </form>

        <div className="headright">
          <button onClick={() => setLang(lang === 'en' ? 'om' : 'en')}>
            <Languages size={19} />
            {lang === 'en' ? 'EN' : 'OM'}
          </button>

          <button onClick={() => setTab('notifications')}>
            <Bell size={20} />
          </button>

          <button onClick={logout}>
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="miniuser">
            <div className="avatar">
              {user?.name?.[0] || 'N'}
            </div>

            <b>{user?.name}</b>
            <small>@{user?.username}</small>
          </div>

          {[
            ['home', Home, 'Home / Mana'],
            ['search', Search, 'Find people / Barbaadi'],
            ['friends', Users, 'Friends / Hiriyoota'],
            ['messages', MessageSquare, 'Messages / Ergaa'],
            ['notifications', Bell, 'Notifications / Beeksisa'],
            ['profile', UserCircle, 'My profile / Profile']
          ].map(([id, Icon, label]) => (
            <button
              key={id}
              className={tab === id ? 'selected' : ''}
              onClick={() =>
                id === 'friends'
                  ? openFriends()
                  : id === 'messages'
                  ? openMessages()
                  : setTab(id)
              }
            >
              <Icon size={19} />
              {label}
            </button>
          ))}

          {user?.isAdmin && (
            <button
              className={tab === 'admin' ? 'selected' : ''}
              onClick={openAdmin}
            >
              <Shield size={19} />
              Admin
            </button>
          )}
        </aside>

        <main className="feed">
          {notice && (
            <div
              className="notice"
              onClick={() => setNotice('')}
            >
              {notice} ×
            </div>
          )}

          {tab === 'home' && (
            <>
              <form className="composer" onSubmit={createPost}>
                <h3>
                  {tr("What's happening?", 'Maal haaraa jira?')}
                </h3>

                <textarea
                  placeholder={tr(
                    'Share something with your community…',
                    'Waa tokko hawaasa kee waliin qoodi…'
                  )}
                  value={body}
                  onChange={e => setBody(e.target.value)}
                />

                <div className="composebottom">
                  <input
                    placeholder="Photo URL (optional)"
                    value={img}
                    onChange={e => setImg(e.target.value)}
                  />

                  <label className="filepick">
                    <Upload size={16} />
                    Choose photo

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={e =>
                        setFile(e.target.files?.[0] || null)
                      }
                    />
                  </label>

                  <button className="primary" type="submit">
                    <Send size={16} />
                    Post
                  </button>
                </div>

                {file && <small>{file.name}</small>}
              </form>

              {posts.map(p => (
                <article className="post" key={p.id}>
                  <div className="posthead">
                    <div className="avatar">
                      {p.author?.name?.[0] || 'N'}
                    </div>

                    <div>
                      <b>{p.author?.name}</b>
                      <small>
                        @{p.author?.username} ·{' '}
                        {new Date(p.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <button
                      className="reportbtn"
                      onClick={() => reportPost(p)}
                    >
                      Report
                    </button>
                  </div>

                  {p.body && (
                    <p className="postbody">{p.body}</p>
                  )}

                  {p.imageUrl && (
                    <img
                      className="postimage"
                      src={p.imageUrl}
                      alt="Post"
                    />
                  )}

                  <div className="poststats">
                    {p.likeCount || 0} likes ·{' '}
                    {p.comments?.length || 0} comments ·{' '}
                    {p.shares || 0} shares
                  </div>

                  <div className="actions">
                    <button onClick={() => like(p.id)}>
                      <Heart size={18} /> Like
                    </button>

                    <button
                      onClick={() =>
                        document.getElementById('c' + p.id)?.focus()
                      }
                    >
                      <MessageCircle size={18} /> Comment
                    </button>

                    <button
                      onClick={async () => {
                        try {
                          await api(`/posts/${p.id}/share`, {
                            method: 'POST'
                          });
                          await load();
                        } catch (e) {
                          setNotice(e.message);
                        }
                      }}
                    >
                      <Share2 size={18} /> Share
                    </button>
                  </div>

                  {(p.comments || []).map(c => (
                    <div className="comment" key={c.id}>
                      <b>{c.user?.name}</b> {c.body}
                    </div>
                  ))}

                  <div className="commentbox">
                    <input
                      id={'c' + p.id}
                      placeholder="Write a comment…"
                      value={comment[p.id] || ''}
                      onChange={e =>
                        setComment({
                          ...comment,
                          [p.id]: e.target.value
                        })
                      }
                    />

                    <button onClick={() => addComment(p.id)}>
                      Send
                    </button>
                  </div>
                </article>
              ))}

              {!posts.length && (
                <section className="panel">
                  <p>No posts yet. Be the first to share!</p>
                </section>
              )}
            </>
          )}

          {tab === 'search' && (
            <section className="panel">
              <h2>Find people / Namoota barbaadi</h2>

              <form onSubmit={search} className="searchform">
                <input
                  value={q}
                  onChange={e => setQ(e.target.value)}
                  placeholder="Name or username"
                />

                <button className="primary">Search</button>
              </form>

              {results.map(u => (
                <div className="person" key={u.id}>
                  <div className="avatar">
                    {u.name?.[0] || 'N'}
                  </div>

                  <b>{u.name}</b>
                  <small>@{u.username}</small>

                  <button onClick={() => follow(u.id)}>
                    Follow
                  </button>

                  <button onClick={() => friend(u.id)}>
                    Add friend
                  </button>

                  <button onClick={() => openChat(u)}>
                    Message
                  </button>
                </div>
              ))}
            </section>
          )}

          {tab === 'friends' && (
            <section className="panel">
              <h2>Friend requests / Gaaffii hiriyummaa</h2>

              {requests.length ? (
                requests.map(x => (
                  <div className="person" key={x.id}>
                    <div className="avatar">
                      {x.sender?.name?.[0] || 'N'}
                    </div>

                    <b>{x.sender?.name}</b>
                    <small>@{x.sender?.username}</small>

                    <button onClick={() => acceptFriend(x.sender.id)}>
                      <Check size={16} /> Accept
                    </button>
                  </div>
                ))
              ) : (
                <p>No pending requests / Gaaffiin hin jiru.</p>
              )}
            </section>
          )}

          {tab === 'messages' && (
            <section className="panel">
              <h2>Messages / Ergaa dhuunfaa</h2>

              <div className="chatlayout">
                <div className="chatlist">
                  {conversations.map(c => (
                    <button
                      key={c.user.id}
                      onClick={() => openChat(c.user)}
                    >
                      {c.user.name}
                      <small>
                        {c.lastMessage?.body?.slice(0, 40)}
                      </small>
                    </button>
                  ))}

                  {!conversations.length && (
                    <p>No conversations yet. Search for a person to message.</p>
                  )}
                </div>

                <div className="chatbox">
                  {chatUser ? (
                    <>
                      <h3>{chatUser.name}</h3>

                      <div className="chatmessages">
                        {messages.map(m => (
                          <div
                            className={
                              m.senderId === user.id ? 'mine' : 'theirs'
                            }
                            key={m.id}
                          >
                            {m.body}
                            <small>
                              {new Date(m.createdAt).toLocaleTimeString()}
                            </small>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={sendMessage}>
                        <input
                          value={message}
                          onChange={e => setMessage(e.target.value)}
                          placeholder="Write a message…"
                        />

                        <button className="primary">
                          <Send size={16} />
                        </button>
                      </form>
                    </>
                  ) : (
                    <p>Select a conversation, or find someone using Search.</p>
                  )}
                </div>
              </div>
            </section>
          )}

          {tab === 'notifications' && (
            <Notifications api={api} />
          )}

          {tab === 'profile' && (
            <section className="panel">
              <div className="avatar big">
                {user?.name?.[0] || 'N'}
              </div>

              <h2>{user?.name}</h2>
              <p>@{user?.username}</p>
              <p>{user?.bio || 'Welcome to NESRU MICHAEL!'}</p>

              <p>
                {user?.counts?.posts || 0} posts ·{' '}
                {user?.counts?.followers || 0} followers ·{' '}
                {user?.counts?.following || 0} following
              </p>

              <button onClick={editProfile}>Edit bio</button>
            </section>
          )}

          {tab === 'admin' && (
            <section className="panel">
              <h2><Shield /> Admin moderation</h2>

              {reports.map(r => (
                <div className="reportrow" key={r.id}>
                  <b>{r.reason}</b>
                  <p>{r.details}</p>

                  <small>
                    Reported by {r.reporter?.username} · Target{' '}
                    {r.targetUser?.username || r.postId} · {r.status}
                  </small>

                  <div>
                    <button onClick={() => updateReport(r.id, 'REVIEWING')}>
                      Review
                    </button>

                    <button onClick={() => updateReport(r.id, 'RESOLVED')}>
                      Resolve
                    </button>

                    <button onClick={() => updateReport(r.id, 'DISMISSED')}>
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}

              {!reports.length && <p>No reports to review.</p>}
            </section>
          )}
        </main>

        <aside className="rightbar">
          <div className="panel">
            <h3>Welcome to NESRU MICHAEL</h3>

            <p>
              {tr(
                'A place to connect, share and grow together.',
                'Bakka wal qunnamuu, qooduu fi waliin guddachuuf.'
              )}
            </p>

            <span className="pill">Public community</span>
          </div>

          <div className="panel">
            <h3>Community guidelines</h3>
            <p>Be respectful · Protect privacy · Share responsibly</p>
          </div>
        </aside>
      </div>
    </>
  );
}

function Notifications({ api }) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api('/notifications')
      .then(data => {
        setNotifications(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
  }, []);

  return (
    <section className="panel">
      <h2>Notifications / Beeksisa</h2>

      {notifications.length ? (
        notifications.map(x => (
          <div className="notification" key={x.id}>
            {x.actor?.name || 'Someone'} {x.message}

            <small>
              {new Date(x.createdAt).toLocaleString()}
            </small>
          </div>
        ))
      ) : (
        <p>No notifications yet.</p>
      )}
    </section>
  );
}

createRoot(document.getElementById('root')).render(<App />);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch(error => console.error('Service worker error:', error));
  });
}
