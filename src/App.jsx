
import { useState, useEffect } from "react";
import {
  Search,
  Inbox,
  Star,
  Archive,
  Send,
  FileText,
  Trash2,
  Plus,
  Sparkles,
  Mail,
  Clock,
  AlertCircle,
  CheckCircle,
  Menu,
  X,
  LogOut,
  RefreshCw,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
      const [token, setToken] = useState(
        () => sessionStorage.getItem("mailmind_token") || ""
      );

      const [password, setPassword] = useState("");
      const [loginError, setLoginError] = useState("");
      const [loggingIn, setLoggingIn] = useState(false);


  const [emailList, setEmailList] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [reply, setReply] = useState("");
  const [generated, setGenerated] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showCompose, setShowCompose] = useState(false);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [editingDraftId, setEditingDraftId] = useState(null);
  const [sortBy, setSortBy] = useState("latest");
  const [generatingReply, setGeneratingReply] = useState(false);

      const handleLogin = async (e) => {
  e.preventDefault();

  setLoggingIn(true);
  setLoginError("");

  try {
    const response = await authFetch(`${API_URL}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    sessionStorage.setItem("mailmind_token", data.token);
    setToken(data.token);
    setPassword("");

  } catch (error) {
    setLoginError(error.message);
  } finally {
    setLoggingIn(false);
  }
};

const handleLogout = () => {
  sessionStorage.removeItem("mailmind_token");
  setToken("");
  setPassword("");
  setEmailList([]);
  setSelectedEmail(null);
};

const authFetch = async (url, options = {}) => {
  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    handleLogout();
    throw new Error("Session expired. Please login again.");
  }

  return response;
};


  // Fetch emails from backend
  const fetchEmails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await authFetch(`${API_URL}/api/emails`);

      if (!response.ok) {
        throw new Error("Failed to fetch emails");
      }

      const data = await response.json();

      setEmailList(data);
      setSelectedEmail((current) => {
        if (current) {
          return data.find((email) => email.id === current.id) || data[0] || null;
        }
        return data[0] || null;
      });
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  
useEffect(() => {
  if (!token) return;

  fetchEmails();
}, [token]);



const totalEmailCount = emailList.filter(
  (email) => !email.trashed
).length;

const unreadEmailCount = emailList.filter(
  (email) =>
    !email.read &&
    !email.trashed &&
    !email.sent &&
    !email.draft
).length;

const sentEmailCount = emailList.filter(
  (email) => email.sent && !email.trashed
).length;

const draftEmailCount = emailList.filter(
  (email) => email.draft && !email.trashed
).length;

const highPriorityCount = emailList.filter(
  (email) => email.priority === "High" && !email.trashed
).length;

const mediumPriorityCount = emailList.filter(
  (email) => email.priority === "Medium" && !email.trashed
).length;

const lowPriorityCount = emailList.filter(
  (email) => email.priority === "Low" && !email.trashed
).length;


const categoryCounts = emailList
  .filter((email) => !email.trashed)
  .reduce((counts, email) => {
    const category = email.category || "Uncategorized";
    counts[category] = (counts[category] || 0) + 1;
    return counts;
  }, {});



  // Search and filter

const filteredEmails = emailList.filter((email) => {
  const searchText = search.trim().toLowerCase();

  const matchesSearch =
    (email.subject || "").toLowerCase().includes(searchText) ||
    (email.sender || "").toLowerCase().includes(searchText) ||
    (email.message || "").toLowerCase().includes(searchText) ||
    (email.category || "").toLowerCase().includes(searchText) ||
    (email.priority || "").toLowerCase().includes(searchText);

  const matchesPriority =
    filter === "All" ||
    filter === "Archived" ||
    filter === "Trash" ||
    filter === "Starred" ||
    filter === "Sent" ||
    filter === "Drafts" ||
    email.priority === filter;

  const matchesFolder =
    filter === "Archived"
      ? email.archived && !email.trashed
      : filter === "Trash"
      ? email.trashed
      : filter === "Starred"
      ? email.starred && !email.archived && !email.trashed
      : filter === "Sent"
      ? email.sent && !email.trashed && !email.archived
      : filter === "Drafts"
      ? email.draft && !email.trashed
      : !email.archived &&
        !email.trashed &&
        !email.sent &&
        !email.draft;

  return matchesSearch && matchesPriority && matchesFolder;
});


const sortedEmails = [...filteredEmails].sort((a, b) => {
  if (sortBy === "high") {
    const priorityOrder = { High: 3, Medium: 2, Low: 1 };
    return (priorityOrder[b.priority] || 0) -
           (priorityOrder[a.priority] || 0);
  }

  const dateA = new Date(a.createdAt || 0).getTime();
  const dateB = new Date(b.createdAt || 0).getTime();

  return sortBy === "oldest"
    ? dateA - dateB
    : dateB - dateA;
});




  // Select email and mark it as read
  
const selectEmail = (email) => {

  // If selected email is a draft
  if (email.draft) {
    setEditingDraftId(email.id);
    setTo(email.to || "");
    setSubject(email.subject || "");
    setMessage(email.message || "");
    setShowCompose(true);
    return;
  }

  // Normal email selection
  setSelectedEmail({ ...email, read: true });

  setEmailList((previousEmails) =>
    previousEmails.map((item) =>
      item.id === email.id
        ? { ...item, read: true }
        : item
    )
  );
};


const updateEmailStatus = async (email, updates) => {
  try {
    const response = await authFetch(
      `${API_URL}/api/emails/${email.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update email");
    }

    // Update email in dashboard state
    setEmailList((previousEmails) =>
      previousEmails.map((item) =>
        item.id === email.id ? data.email : item
      )
    );

    // Update selected email also
    setSelectedEmail((previousEmail) =>
      previousEmail?.id === email.id
        ? data.email
        : previousEmail
    );

  } catch (error) {
    console.error("Email Status Update Error:", error);
    alert(error.message);
  }
};



const sendEmail = async () => {
  if (!to.trim() || !subject.trim() || !message.trim()) {
    alert("Please fill all email fields!");
    return;
  }

  try {
    let response;

    if (editingDraftId) {
      response = await authFetch(
        `${API_URL}/api/emails/${editingDraftId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            to,
            subject,
            message,
            draft: false,
            sent: true,
          }),
        }
      );
    } else {
      response = await authFetch(
        `${API_URL}/api/send-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            to,
            subject,
            message,
          }),
        }
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save email");
    }

    alert("Email moved to Sent successfully!");

    setTo("");
    setSubject("");
    setMessage("");
    setEditingDraftId(null);
    setShowCompose(false);

    await fetchEmails();

  } catch (error) {
    console.error("Send Email Error:", error);
    alert("Failed to save email!");
  }
};




const saveDraft = async () => {
  if (!to.trim() && !subject.trim() && !message.trim()) {
    alert("Please enter some email details first!");
    return;
  }

  try {
    let response;

    if (editingDraftId) {
      response = await authFetch(
        `	${API_URL}/api/emails/${editingDraftId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            to,
            subject,
            message,
            draft: true,
            sent: false,
          }),
        }
      );
    } else {
      response = await authFetch(
        `${API_URL}/api/save-draft`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ to, subject, message }),
        }
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save draft");
    }

    alert(editingDraftId ? "Draft updated!" : "Draft saved!");

    setTo("");
    setSubject("");
    setMessage("");
    setEditingDraftId(null);
    setShowCompose(false);

    await fetchEmails();

  } catch (error) {
    console.error("Save Draft Error:", error);
    alert("Failed to save draft!");
  }
};


const deleteDraft = async () => {
  if (!editingDraftId) return;

  const confirmDelete = window.confirm(
    "Are you sure you want to delete this draft?"
  );

  if (!confirmDelete) return;

  try {
    const response = await authFetch(
      `${API_URL}/api/emails/${editingDraftId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          draft: false,
          trashed: true,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete draft");
    }

    alert("Draft moved to Trash!");

    setTo("");
    setSubject("");
    setMessage("");
    setEditingDraftId(null);
    setShowCompose(false);

    await fetchEmails();

  } catch (error) {
    console.error("Delete Draft Error:", error);
    alert("Failed to delete draft!");
  }
};





  // Generate demo smart reply

const generateReply = async () => {
  if (!selectedEmail || generatingReply) return;

  try {
    setGeneratingReply(true);
    setGenerated(false);
    setReply("");

    const response = await authFetch(
      `${API_URL}/api/generate-reply`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: selectedEmail.sender,
          subject: selectedEmail.subject,
          message: selectedEmail.message,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to generate reply");
    }

    setReply(data.reply);
    setGenerated(true);

  } catch (error) {
    console.error("Smart Reply Error:", error);
    setReply("Error: " + error.message);
    setGenerated(true);

  } finally {
    setGeneratingReply(false);
  }
};



const [analyzing, setAnalyzing] = useState(false);
const [analysisReason, setAnalysisReason] = useState("");

const analyzePriority = async () => {
  if (!selectedEmail || analyzing) return;

  try {
    setAnalyzing(true);
    setAnalysisReason("");

    const response = await authFetch(
      `${API_URL}/api/prioritize-email`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
       body: JSON.stringify({
      id: selectedEmail.id,
      sender: selectedEmail.sender,
      subject: selectedEmail.subject,
      message: selectedEmail.message,
    }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Priority analysis failed");
    }

    const updatedEmail = {
      ...selectedEmail,
      priority: data.priority,
      category: data.category,
    };

    setSelectedEmail(updatedEmail);

    setEmailList((previousEmails) =>
      previousEmails.map((email) =>
        email.id === selectedEmail.id
          ? updatedEmail
          : email
      )
    );

    setAnalysisReason(data.reason);

  } catch (error) {
    console.error("Priority Analysis Error:", error);
    setAnalysisReason("Error: " + error.message);
  } finally {
    setAnalyzing(false);
  }
};


  // Dashboard statistics
  const totalEmails = emailList.length;

  const unreadEmails = emailList.filter(
    (email) => !email.read
  ).length;

  const highPriorityEmails = emailList.filter(
    (email) => email.priority === "High"
  ).length;

  const mediumPriorityEmails = emailList.filter(
    (email) => email.priority === "Medium"
  ).length;


  if (!token) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <div className="mb-8 text-center">
          <Sparkles
            size={42}
            className="mx-auto mb-4 text-indigo-600"
          />

          <h1 className="text-3xl font-bold text-indigo-600">
            MailMind AI
          </h1>

          <p className="mt-2 text-slate-500">
            AI-Powered Email Management
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block font-medium text-slate-700">
              Demo Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
            />
          </div>

          {loginError && (
            <p className="text-sm text-red-600">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full rounded-lg bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loggingIn ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Secure Demo Access
        </p>

      </div>
    </div>
  );
}


  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">

      {/* Mobile Header */}
      <div className="flex items-center justify-between bg-white p-4 shadow-sm lg:hidden">
        <h1 className="text-xl font-bold text-indigo-600">
          MailMind AI
        </h1>

        <button onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-white p-5 shadow-lg transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <h1 className="mb-10 hidden text-2xl font-bold text-indigo-600 lg:block">
            <Sparkles className="mr-2 inline" size={23} />
            MailMind AI
          </h1>


          <button onClick={() => setShowCompose(true)} 
            className="mb-8 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700">
            <Plus size={18} />
            Compose
          </button>

          <nav className="space-y-3">


            <button
            onClick={() => setFilter("All")}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-slate-600 hover:bg-slate-100"
          >
            <Inbox size={19} />
            Inbox
            <span className="ml-auto text-sm">
              {totalEmails}
            </span>
          </button>

      

            
        <button
          onClick={() => setFilter("Starred")}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-slate-600 hover:bg-slate-100"
        >
          <Star size={19} />
          Starred
        </button>



            <button
              onClick={() => setFilter("Archived")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-slate-600 hover:bg-slate-100"
            >
              <Archive size={19} />
              Archived
            </button>


           
            <button
              onClick={() => setFilter("Sent")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-slate-600 hover:bg-slate-100"
            >
              <Send size={19} />
              Sent
            </button>

            <button
              onClick={() => setFilter("Drafts")}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100"
            >
              <FileText size={18} />
              Drafts
            </button>


            
            <button
              onClick={() => setFilter("Trash")}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-slate-600 hover:bg-slate-100"
            >
              <Trash2 size={19} />
              Trash
            </button>


          </nav>

          <div className="mt-10 rounded-xl bg-indigo-50 p-4">
            <div className="mb-2 flex items-center gap-2 font-semibold text-indigo-700">
              <Sparkles size={18} />
              AI Assistant
            </div>

            <p className="text-sm text-slate-600">
              Your emails are organized with smart prioritization.
            </p>
          </div>
          <button
              onClick={handleLogout}
              className="mt-6 flex w-full items-center gap-3 rounded-lg px-4 py-3 text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={20} />
              Logout
            </button>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-4 md:p-7">

          {/* Top Heading */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">
                Inbox Dashboard
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your emails intelligently with AI.
              </p>
            </div>

            <button
              onClick={fetchEmails}
              className="flex items-center gap-2 rounded-lg border bg-white px-4 py-2 text-sm hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>


        {/* Dashboard Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Emails</p>
            <h2 className="mt-2 text-3xl font-bold text-indigo-600">
              {totalEmailCount}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Unread Emails</p>
            <h2 className="mt-2 text-3xl font-bold text-orange-500">
              {unreadEmailCount}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Sent Emails</p>
            <h2 className="mt-2 text-3xl font-bold text-green-600">
              {sentEmailCount}
            </h2>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Draft Emails</p>
            <h2 className="mt-2 text-3xl font-bold text-purple-600">
              {draftEmailCount}
            </h2>
          </div>

        </div>



{/* Email Analytics */}
<div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">

  {/* Priority Analytics */}
  <div className="rounded-xl bg-white p-5 shadow-sm">
    <h3 className="mb-5 text-lg font-bold text-slate-800">
      Email Priority Analytics
    </h3>

    {[
      { name: "High", count: highPriorityCount, color: "bg-red-500" },
      { name: "Medium", count: mediumPriorityCount, color: "bg-yellow-500" },
      { name: "Low", count: lowPriorityCount, color: "bg-green-500" },
    ].map((item) => {
      const total = highPriorityCount + mediumPriorityCount + lowPriorityCount;
      const percentage = total ? (item.count / total) * 100 : 0;

      return (
        <div key={item.name} className="mb-5">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium">{item.name}</span>
            <span className="text-slate-500">{item.count}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`${item.color} h-full rounded-full`}
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>
      );
    })}
  </div>

          {/* Category Analytics */}
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="mb-5 text-lg font-bold text-slate-800">
              Email Categories
            </h3>

            {Object.entries(categoryCounts).length === 0 ? (
              <p className="text-sm text-slate-500">No category data available.</p>
            ) : (
              Object.entries(categoryCounts).map(([category, count]) => (
                <div
                  key={category}
                  className="mb-4 flex items-center justify-between rounded-lg bg-slate-50 p-3"
                >
                  <span className="text-sm font-medium text-slate-700">
                    {category}
                  </span>
                  <span className="font-bold text-indigo-600">{count}</span>
                </div>
              ))
            )}
          </div>

        </div>



          {/* Loading */}
          {loading && (
            <div className="mb-5 rounded-xl bg-white p-5 text-center">
              <RefreshCw className="mx-auto mb-2 animate-spin text-indigo-600" />
              Loading emails...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-5 flex items-center gap-2 rounded-xl bg-red-50 p-4 text-red-600">
              <AlertCircle size={20} />
              Error: {error}
            </div>
          )}

          {/* Email Dashboard */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* Email List */}
            <section className="overflow-hidden rounded-2xl bg-white shadow-sm">

              <div className="border-b p-5">

                <h3 className="mb-4 text-lg font-bold">
                  Emails
                </h3>

                {/* Search */}
                <div className="flex items-center gap-2 rounded-xl border bg-slate-50 px-3">
                  <Search size={18} className="text-slate-400" />

                 <input
                  type="text"
                  placeholder="Search emails..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent py-3 text-sm outline-none"
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Clear Search ✕
                  </button>
                )}
                <div className="mt-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="rounded-lg border bg-white px-3 py-2 text-sm"
                  >
                    <option value="latest">Latest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="high">High Priority First</option>
                  </select>
                </div>

                </div>

                {/* Filters */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {["All", "High", "Medium", "Low"].map((item) => (
                    <button
                      key={item}
                      onClick={() => setFilter(item)}
                      className={`rounded-lg px-4 py-2 text-sm font-medium ${
                        filter === item
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

              </div>

              {/* Email Items */}
              <div className="max-h-[600px] overflow-y-auto">

                {!loading && filteredEmails.length === 0 && (
                  <p className="p-6 text-center text-sm text-slate-500">
                    No emails found.
                  </p>
                )}

                {sortedEmails.map((email) => (
                  <button
                    key={email.id}
                    onClick={() => selectEmail(email)}
                    className={`w-full border-b p-5 text-left transition hover:bg-indigo-50 ${
                      selectedEmail?.id === email.id
                        ? "bg-indigo-50"
                        : ""
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">

                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                            email.read ? "bg-slate-300" : "bg-indigo-600"
                          }`}
                        />

                        <span
                          className={`truncate text-sm ${
                            email.read
                              ? "font-medium text-slate-600"
                              : "font-bold text-slate-900"
                          }`}
                        >
                          {email.sender}
                        </span>
                      </div>

                      <span className="shrink-0 text-xs text-slate-400">
                        {email.time}
                      </span>

                    </div>

                    <h4 className="mb-1 truncate text-sm font-semibold">
                      {email.subject}
                    </h4>

                    <p className="mb-3 line-clamp-2 text-sm text-slate-500">
                      {email.message}
                    </p>

                    <div className="flex items-center justify-between">

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                        {email.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          email.priority === "High"
                            ? "bg-red-100 text-red-600"
                            : email.priority === "Medium"
                            ? "bg-orange-100 text-orange-600"
                            : "bg-green-100 text-green-600"
                        }`}
                      >
                        {email.priority} Priority
                      </span>

                    </div>
                  </button>
                ))}

              </div>
            </section>

            {/* Email Details */}
            <section className="rounded-2xl bg-white p-5 shadow-sm md:p-6">

              {selectedEmail ? (
                <>
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-lg font-bold">
                      Email Details
                    </h3>


<div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 p-4">
  <div className="mb-3 flex items-center gap-2">
    <Sparkles className="text-indigo-600" size={20} />
    <h3 className="font-bold text-indigo-700">
      AI Email Prioritization
    </h3>
  </div>

      <button
        onClick={analyzePriority}
        disabled={analyzing}
        className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {analyzing ? "Analyzing Email..." : "Analyze Email Priority"}
      </button>

  {analysisReason && (
    <p className="mt-3 text-sm text-slate-700">
      {analysisReason}
    </p>
  )}
</div>


                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      <CheckCircle className="mr-1 inline" size={13} />
                      Selected
                    </span>
                  </div>

                  <div className="mb-5 border-b pb-5">

                   
            <div className="mb-5">
              <h2 className="mb-3 text-2xl font-bold text-slate-800">
                {selectedEmail.subject || "(No Subject)"}
              </h2>

              <div className="mb-4 flex flex-wrap gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  selectedEmail.priority === "High"
                    ? "bg-red-100 text-red-700"
                    : selectedEmail.priority === "Medium"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-green-100 text-green-700"
                }`}>
                  {selectedEmail.priority || "Not Analyzed"} Priority
                </span>

                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {selectedEmail.category || "Uncategorized"}
                </span>
              </div>
            </div>


           <div className="mb-5 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
              <button
                onClick={() =>
                  updateEmailStatus(selectedEmail, {
                    starred: !selectedEmail.starred,
                  })
                }
                className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                <Star
                  size={20}
                  fill={selectedEmail.starred ? "currentColor" : "none"}
                  className={
                    selectedEmail.starred
                      ? "text-yellow-500"
                      : "text-slate-400"
                  }
                />
                {selectedEmail.starred ? "Unstar" : "Star"}
             </button>

             <button
            onClick={() =>
              updateEmailStatus(selectedEmail, {
                read: !selectedEmail.read,
              })
            }
            className="mt-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
          >
            {selectedEmail.read ? "Mark as Unread" : "Mark as Read"}
             </button>

              <button
            onClick={() =>
              updateEmailStatus(selectedEmail, {
                archived: !selectedEmail.archived,
              })
            }
            className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
          >
            <Archive size={18} />
            {selectedEmail.archived ? "Unarchive Email" : "Archive Email"}
             </button>

             <button
            onClick={() =>
              updateEmailStatus(selectedEmail, {
                trashed: !selectedEmail.trashed,
                archived: false,
              })
            }
            className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
          >
            <Trash2 size={18} />
            {selectedEmail.trashed ? "Restore Email" : "Move to Trash"}
             </button>
        </div>



                    
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-50 p-4">

                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-600">
                      {(selectedEmail.sender || "U").charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-800">
                        {selectedEmail.sender || "Unknown Sender"}
                      </p>

                      <p className="text-sm text-slate-500">
                        {selectedEmail.email || "Email address unavailable"}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500">
                    {selectedEmail.time || "Date unavailable"}
                  </p>

                </div>


                  </div>

                 <div className="mb-6 min-h-32 rounded-xl border border-slate-100 bg-white p-5">
                  <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                    {selectedEmail.message || "No message content available."}
                  </p>
                </div>

                  {/* AI Reply Section */}
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">

                    <div className="mb-4 flex items-center gap-2">
                      <Sparkles className="text-indigo-600" size={20} />

                      <h3 className="font-bold text-indigo-700">
                        AI Smart Reply
                      </h3>
                    </div>

                    <p className="mb-4 text-sm text-slate-600">
                      Generate a suggested reply for this email.
                    </p>

                    
              <button
                onClick={generateReply}
                disabled={generatingReply}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles size={17} />
                {generatingReply ? "Generating Reply..." : "Generate Smart Reply"}
              </button>


                    {generated && (
                      <div className="mt-4">

                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                          Suggested Reply
                        </label>

                        <textarea
                          value={reply}
                          onChange={(e) => setReply(e.target.value)}
                          rows={7}
                          className="w-full rounded-xl border bg-white p-3 text-sm leading-6 outline-none focus:border-indigo-400"
                        />

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(reply);
                          }}
                          className="mt-3 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                        >
                          Copy Reply
                        </button>

                      </div>
                    )}

                  </div>
                </>
              ) : (
                <div className="flex min-h-80 flex-col items-center justify-center text-center">
                  <Mail size={45} className="mb-4 text-slate-300" />

                  <h3 className="font-semibold text-slate-600">
                    No Email Selected
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    Select an email to view its details.
                  </p>
                </div>
              )}

            </section>

          </div>

          <p className="mt-7 text-center text-xs text-slate-400">
            MailMind AI - Smart Email Management System
          </p>

        </main>
      </div>

{showCompose && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-800">
          Compose Email
        </h2>

        <button
          onClick={() => setShowCompose(false)}
          className="text-2xl text-slate-500 hover:text-red-500"
        >
          ×
        </button>
      </div>

      <div className="space-y-4">

        <input
          type="email"
          placeholder="Recipient email"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
        />

        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full rounded-lg border p-3 outline-none focus:border-blue-500"
        />

        <textarea
          placeholder="Write your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={7}
          className="w-full resize-none rounded-lg border p-3 outline-none focus:border-blue-500"
        />

         
        <button
          onClick={saveDraft}
          className="w-full rounded-lg border border-blue-600 py-3 font-semibold text-blue-600 hover:bg-blue-50"
        >
          <FileText size={17} className="mr-2 inline" />
          Save Draft
        </button>

        
      {editingDraftId && (
        <button
          onClick={deleteDraft}
          className="w-full rounded-lg border border-red-500 py-3 font-semibold text-red-600 hover:bg-red-50"
        >
          <Trash2 size={17} className="mr-2 inline" />
          Delete Draft
        </button>
      )}



        <button
          onClick={sendEmail}
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
        >
          <Send size={17} className="mr-2 inline" />
          Save to Sent
        </button>

      </div>
    </div>
  </div>
)}


    </div>
  );
}

export default App;
