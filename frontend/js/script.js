const INITIAL_STATE = {
  activeRole: 'student',
  authenticatedRole: null,
  authenticatedUser: null,
  pendingRoomId: null,
  activeTab: 'search',
  authMode: 'login',
  currentStudentEmail: null,
  students: [
    { name: 'Chidi Okafor', regNo: '2024934012', email: 'chidi.okafor@stu.unizik.edu.ng', phone: '0803 111 2233' },
    { name: 'Adaeze Nwosu', regNo: '2024934045', email: 'adaeze.nwosu@stu.unizik.edu.ng', phone: '0806 444 5566' },
  ],
  hostels: [
    { id: 1, name: 'Favour Court Lodge', location: 'Ifite', address: 'Behind Unizik Gate, Ifite Awka', manager: 'Mr. Obi', managerEmail: 'manager@favourcourt.ng', approved: true },
    { id: 2, name: 'Heritage Student Villa', location: 'Amansea', address: 'Expressway Axis, Amansea', manager: 'Mrs. Eze', managerEmail: 'manager@heritagevilla.ng', approved: true },
    { id: 3, name: 'Victory Annex', location: 'Tempsite', address: 'Tempsite Layout, Awka', manager: 'Mr. Ugwu', managerEmail: 'manager@victoryannex.ng', approved: true },
    { id: 4, name: 'Cedar Crest Residence', location: 'Ifite', address: 'School Road Extension, Ifite', manager: 'Mr. Nwankwo', managerEmail: 'manager@cedarcrest.ng', approved: false },
  ],
  rooms: [
    { id: 101, hostelId: 1, roomNumber: 'RM-101', roomType: 'Single Self-Contain', rent: 240000, amenities: ['Steady Water', '24/7 Security', 'Tiled Floor'], status: 'Available' },
    { id: 102, hostelId: 1, roomNumber: 'RM-102', roomType: '2-Bed Shared', rent: 150000, amenities: ['Steady Water', 'Generator/Solar'], status: 'Available' },
    { id: 103, hostelId: 2, roomNumber: 'RM-201', roomType: 'Single Room & Parlour', rent: 320000, amenities: ['Steady Water', '24/7 Security', 'Generator/Solar', 'Tiled Floor'], status: 'Available' },
    { id: 104, hostelId: 3, roomNumber: 'RM-305', roomType: '4-Bed Student Lodge', rent: 110000, amenities: ['24/7 Security', 'Tiled Floor'], status: 'Reserved' },
    { id: 105, hostelId: 4, roomNumber: 'RM-401', roomType: 'Single Self-Contain', rent: 260000, amenities: ['Steady Water', '24/7 Security', 'Generator/Solar'], status: 'Available' },
  ],
  bookings: [
    {
      id: 'BK-9001',
      studentEmail: 'chidi.okafor@stu.unizik.edu.ng',
      roomId: 104,
      amount: 110000,
      status: 'Pending Payment',
      reference: '',
      paidAt: '',
    },
  ],
  logs: [
    'System initialized in Student Guest Browse Mode.',
    'Booking BK-9001 created for Chidi Okafor on RM-305 (Reserved).',
  ],
};

let state = structuredClone(INITIAL_STATE);

const formatNaira = (amount) => '₦' + Number(amount).toLocaleString('en-NG');
const getHostel = (id) => state.hostels.find((h) => h.id === id);
const getRoom = (id) => state.rooms.find((r) => r.id === id);
const getStudent = (email) => state.students.find((s) => s.email === email) || null;
const isStudentSignedIn = () => state.authenticatedRole === 'student' && Boolean(state.currentStudentEmail);
const isAdmin = () => state.authenticatedRole === 'admin';
const isAdminReadOnly = () => state.authenticatedRole === 'admin';
const isCurrentManager = (hostel) =>
  Boolean(hostel && state.authenticatedRole === 'manager' &&
    hostel.managerEmail?.toLowerCase() === state.authenticatedUser?.email?.toLowerCase());
const canManageHostel = (hostel) => isAdmin() || isCurrentManager(hostel);
const getManagedHostels = () =>
  isAdmin() ? state.hostels : state.hostels.filter(isCurrentManager);
const canManageRoom = (room) => !isAdminReadOnly() && canManageHostel(room ? getHostel(room.hostelId) : null);
const canManageBooking = (booking) => {
  if (isAdminReadOnly()) return false;
  const room = booking ? getRoom(booking.roomId) : null;
  return canManageRoom(room);
};

function showToast(message, type = 'info') {
  const banner = document.getElementById('toastBanner');
  const inner = document.getElementById('toastInner');
  const text = document.getElementById('toastMessage');
  const styles = {
    success: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    error: 'bg-rose-50 text-rose-900 border-rose-200',
    info: 'bg-slate-900 text-white border-slate-800',
  };
  inner.className = `rounded-xl px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 border shadow-sm ${styles[type] || styles.info}`;
  text.textContent = message;
  banner.classList.remove('hidden');
}

function addLog(entry) {
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  state.logs.unshift(`[${timestamp}] ${entry}`);
}

function updateSessionHeader() {
  const roleBadge = document.getElementById('activeRoleBadge');
  const userLabel = document.getElementById('authenticatedUserLabel');
  const openStudentBtn = document.getElementById('openStudentAuthBtn');
  const openStaffBtn = document.getElementById('openRoleAuthBtn');
  const signOutBtn = document.getElementById('signOutRoleBtn');
  const accountLockIcon = document.getElementById('accountLockIcon');
  const mgrLockIcon = document.getElementById('managerLockIcon');
  const adminLockIcon = document.getElementById('adminLockIcon');

  roleBadge.textContent = state.activeRole.toUpperCase();

  if (state.authenticatedRole && state.authenticatedUser) {
    userLabel.textContent = `${state.authenticatedUser.name} (${state.authenticatedRole.toUpperCase()})`;
    openStudentBtn.classList.add('hidden');
    openStaffBtn.classList.add('hidden');
    signOutBtn.classList.remove('hidden');
  } else {
    userLabel.textContent = 'Guest Browser';
    openStudentBtn.classList.remove('hidden');
    openStaffBtn.classList.remove('hidden');
    signOutBtn.classList.add('hidden');
  }

  accountLockIcon.textContent = isStudentSignedIn() ? '🔓' : '🔒';
  mgrLockIcon.textContent = state.authenticatedRole === 'manager' || state.authenticatedRole === 'admin' ? '🔓' : '🔒';
  adminLockIcon.textContent = state.authenticatedRole === 'admin' ? '🔓' : '🔒';
}

function switchTab(tab) {
  if (tab === 'account' && !isStudentSignedIn()) {
    showToast('Student sign-in is required to view bookings, payments, or receipts.', 'error');
    openAuthModal('student');
    return;
  }

  if (tab === 'manager' && state.authenticatedRole !== 'manager' && state.authenticatedRole !== 'admin') {
    showToast('Hostel Manager authentication required. Please sign in first.', 'error');
    openAuthModal('manager');
    return;
  }

  if (tab === 'admin' && state.authenticatedRole !== 'admin') {
    showToast('Administrator privileges required. Please sign in with an Admin account.', 'error');
    openAuthModal('admin');
    return;
  }

  state.activeTab = tab;
  document.querySelectorAll('.main-tab').forEach((btn) => {
    const active = btn.dataset.tab === tab;
    btn.className = `main-tab px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition flex items-center gap-1.5 ${
      active ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
    }`;
  });

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('hidden', panel.id !== `tab-${tab}`);
  });

  renderAll();
}

function openAuthModal(targetRole = 'student', pendingRoomId = null) {
  state.pendingRoomId = pendingRoomId;
  const modal = document.getElementById('roleAuthModal');
  const roleSelect = document.getElementById('authTargetRole');
  const emailInput = document.getElementById('authEmailInput');
  const titleEl = document.getElementById('roleModalTitle');
  const subtitleEl = document.getElementById('roleModalSubtitle');

  roleSelect.value = targetRole;

  if (targetRole === 'student') {
    titleEl.textContent = 'Student Sign In';
    subtitleEl.textContent = pendingRoomId
      ? 'Sign in with a student account to lock this room and proceed to payment.'
      : 'Sign in with a student account to manage bookings, verify payments, and view receipts.';
    emailInput.value = 'chidi.okafor@stu.unizik.edu.ng';
  } else if (targetRole === 'manager') {
    titleEl.textContent = 'Hostel Manager Sign In';
    subtitleEl.textContent = 'Sign in with a Hostel Manager account to manage rooms and availability.';
    emailInput.value = 'manager@victoryannex.ng';
  } else {
    titleEl.textContent = 'Administrator Sign In';
    subtitleEl.textContent = 'Sign in with an Administrator account to approve hostels and inspect logs.';
    emailInput.value = 'admin@unizik.edu.ng';
  }

  modal.classList.remove('hidden');
}

function closeAuthModal() {
  document.getElementById('roleAuthModal').classList.add('hidden');
}

function handleRoleAuthenticate(targetRole, email) {
  const roomToBookAfterLogin = state.pendingRoomId;
  state.pendingRoomId = null;

  if (targetRole === 'admin') {
    state.authenticatedRole = 'admin';
    state.authenticatedUser = { name: 'UNIZIK System Admin', email };
    state.activeRole = 'admin';
    state.currentStudentEmail = null;
    addLog(`Authenticated as System Administrator (${email}).`);
    showToast('Signed in as Administrator.', 'success');
    closeAuthModal();
    updateSessionHeader();
    switchTab('admin');
    return;
  }

  if (targetRole === 'manager') {
    state.authenticatedRole = 'manager';
    state.authenticatedUser = { name: 'Hostel Manager', email };
    state.activeRole = 'manager';
    state.currentStudentEmail = null;
    addLog(`Authenticated as Hostel Manager (${email}).`);
    showToast('Signed in as Hostel Manager.', 'success');
    closeAuthModal();
    updateSessionHeader();
    switchTab('manager');
    return;
  }

  let student = getStudent(email);
  if (!student) {
    student = { name: email.split('@')[0] || 'Student', regNo: '2024934999', email, phone: '0800 000 0000' };
    state.students.push(student);
  }
  state.authenticatedRole = 'student';
  state.authenticatedUser = student;
  state.activeRole = 'student';
  state.currentStudentEmail = student.email;
  addLog(`Student signed in: ${student.name} (${student.email}).`);
  showToast(`Signed in as ${student.name}.`, 'success');

  closeAuthModal();
  updateSessionHeader();

  if (roomToBookAfterLogin) {
    renderAll();
    handleBookRoom(roomToBookAfterLogin);
    return;
  }

  switchTab('account');
}

function handleSignOut() {
  const prev = state.authenticatedUser?.name || 'User';
  state.authenticatedRole = null;
  state.authenticatedUser = null;
  state.currentStudentEmail = null;
  state.pendingRoomId = null;
  state.activeRole = 'student';
  document.getElementById('receiptCardContainer').classList.add('hidden');
  addLog(`${prev} signed out. Returned to Student guest browsing mode.`);
  showToast('Signed out. You can still browse rooms freely; sign in to book or pay.', 'info');
  updateSessionHeader();
  switchTab('search');
}

function renderSearchTab() {
  const badgeEl = document.getElementById('currentUserBadge');
  if (isStudentSignedIn()) {
    const student = getStudent(state.currentStudentEmail);
    badgeEl.textContent = `${student.name} (${student.regNo})`;
  } else if (state.authenticatedUser) {
    badgeEl.textContent = `${state.authenticatedUser.name} (${state.authenticatedRole.toUpperCase()})`;
  } else {
    badgeEl.textContent = 'Guest Browser (Browse Only)';
  }

  const loc = document.getElementById('filterLocation').value;
  const maxPrice = Number(document.getElementById('filterMaxPriceInput').value) || 500000;
  const statusFilter = document.getElementById('filterStatus').value;
  const selectedAmenities = Array.from(document.querySelectorAll('.amenity-cb:checked')).map((cb) => cb.value);

  const filtered = state.rooms.filter((room) => {
    const hostel = getHostel(room.hostelId);
    if (!hostel || !hostel.approved) return false;
    if (loc !== 'ALL' && hostel.location !== loc) return false;
    if (room.rent > maxPrice) return false;
    if (statusFilter !== 'ALL' && room.status !== statusFilter) return false;
    if (selectedAmenities.some((am) => !room.amenities.includes(am))) return false;
    return true;
  });

  document.getElementById('roomCountLabel').textContent = filtered.length;
  const grid = document.getElementById('roomsGrid');

  if (!filtered.length) {
    grid.innerHTML = `<div class="col-span-full bg-white border border-slate-200 rounded-2xl p-8 text-center text-slate-500">No approved rooms match your current filters.</div>`;
    return;
  }

  const statusBadge = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Reserved: 'bg-amber-50 text-amber-800 border-amber-200',
    Booked: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  grid.innerHTML = filtered.map((room) => {
    const hostel = getHostel(room.hostelId);
    const isAvailable = room.status === 'Available';
    return `
      <div class="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm">
        <div class="space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <span class="text-xs font-semibold text-emerald-700 uppercase tracking-wider">${hostel.location} • ${room.roomNumber}</span>
              <h3 class="text-base font-bold text-slate-900">${hostel.name}</h3>
              <p class="text-xs text-slate-500">${hostel.address}</p>
            </div>
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full border ${statusBadge[room.status] || ''}">${room.status}</span>
          </div>
          <p class="text-xs text-slate-700 font-medium">${room.roomType}</p>
          <div class="flex flex-wrap gap-1.5">
            ${room.amenities.map((a) => `<span class="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-lg">${a}</span>`).join('')}
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span class="block text-[11px] text-slate-500">Annual Rent</span>
            <span class="text-base font-bold text-slate-900">${formatNaira(room.rent)}</span>
          </div>
          <button
            type="button"
            onclick="handleBookRoom(${room.id})"
            class="px-4 py-2 rounded-xl text-xs font-semibold transition ${
              isAvailable
                ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
            }"
          >
            ${isAvailable ? (isStudentSignedIn() ? 'Book & Lock Room' : 'Login to Book') : 'Room Unavailable'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function handleBookRoom(roomId) {
  if (!isStudentSignedIn()) {
    showToast('Please sign in with a student account first to book and lock a room.', 'info');
    openAuthModal('student', roomId);
    return;
  }

  const room = getRoom(roomId);
  const hostel = getHostel(room.hostelId);

  if (room.status !== 'Available') {
    const msg = `Double-allocation blocked: ${hostel.name} (${room.roomNumber}) is currently ${room.status}.`;
    addLog(msg);
    showToast(msg, 'error');
    renderAll();
    return;
  }

  room.status = 'Reserved';
  const bookingId = 'BK-' + Math.floor(1000 + Math.random() * 9000);
  state.bookings.unshift({
    id: bookingId,
    studentEmail: state.currentStudentEmail,
    roomId: room.id,
    amount: room.rent,
    status: 'Pending Payment',
    reference: '',
    paidAt: '',
  });
  const student = getStudent(state.currentStudentEmail);
  addLog(`${student.name} locked ${hostel.name} ${room.roomNumber} under booking ${bookingId}.`);
  showToast(`Room ${room.roomNumber} locked for ${student.name} (Booking ${bookingId}). Complete payment in Tab 2.`, 'success');
  renderAll();
}

function renderAccountTab() {
  if (!isStudentSignedIn()) {
    document.getElementById('studentSessionSummary').textContent = 'Not Signed In';
    document.getElementById('studentBookingsList').innerHTML = `
      <div class="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center space-y-2">
        <p class="text-sm font-bold text-amber-900">Student Sign-In Required</p>
        <p class="text-xs text-amber-800">Sign in or register on the left to view your locked rooms, submit payment references, and print receipts.</p>
      </div>
    `;
    return;
  }

  const student = getStudent(state.currentStudentEmail);
  document.getElementById('studentSessionSummary').textContent = `${student.name} • ${student.regNo}`;

  const myBookings = state.bookings.filter((b) => b.studentEmail === state.currentStudentEmail);
  const container = document.getElementById('studentBookingsList');

  if (!myBookings.length) {
    container.innerHTML = `<div class="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">No bookings yet for ${student.name}. Lock a room in Tab 1 to start.</div>`;
    return;
  }

  container.innerHTML = myBookings.map((b) => {
    const room = getRoom(b.roomId);
    const hostel = room ? getHostel(room.hostelId) : null;
    const isConfirmed = b.status === 'Confirmed';
    const isSubmitted = b.status === 'Payment Submitted';
    return `
      <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="font-mono text-xs font-bold text-slate-900">${b.id}</span>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full ${isConfirmed ? 'bg-emerald-100 text-emerald-800' : isSubmitted ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}">${b.status}</span>
          </div>
          <p class="text-sm font-bold text-slate-900">${hostel ? hostel.name : 'Hostel'} — Room ${room ? room.roomNumber : ''}</p>
          <p class="text-xs text-slate-600">Amount: ${formatNaira(b.amount)} ${b.reference ? `• Ref: <span class="font-mono">${b.reference}</span>` : ''}</p>
          ${isSubmitted ? '<p class="text-xs text-blue-700">Your reference has been submitted and is awaiting manager verification.</p>' : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${b.status === 'Pending Payment' ? `
            <input id="ref-${b.id}" type="text" maxlength="60" placeholder="Enter payment reference" class="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs w-44" />
            <button type="button" onclick="submitPaymentReference('${b.id}')" class="px-3.5 py-1.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition">
              Submit Reference
            </button>
          ` : isConfirmed ? `
            <button type="button" onclick="openReceipt('${b.id}')" class="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition">
              View Receipt
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function submitPaymentReference(bookingId) {
  if (!isStudentSignedIn()) {
    openAuthModal('student');
    return;
  }

  const booking = state.bookings.find(
    (b) => b.id === bookingId && b.studentEmail === state.currentStudentEmail
  );
  if (!booking || booking.status !== 'Pending Payment') return;

  const input = document.getElementById(`ref-${bookingId}`);
  const ref = (input?.value || '').trim();

  if (!ref) {
    showToast('Please enter your payment reference before submitting.', 'error');
    input?.focus();
    return;
  }

  booking.reference = ref;
  booking.status = 'Payment Submitted';
  addLog(`Payment reference submitted for booking ${booking.id}.`);
  showToast('Payment reference submitted. Awaiting manager verification.', 'success');
  renderAll();
}

function openReceipt(bookingId) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) return;
  if (booking.status !== 'Confirmed') {
    showToast('A receipt will be available after the manager verifies your payment.', 'error');
    return;
  }
  if (isStudentSignedIn() && booking.studentEmail !== state.currentStudentEmail) {
    showToast('You can only view receipts for your own bookings.', 'error');
    return;
  }
  const student = getStudent(booking.studentEmail) || { name: 'Student', regNo: 'N/A' };
  const room = getRoom(booking.roomId);
  const hostel = room ? getHostel(room.hostelId) : null;

  document.getElementById('receiptContent').innerHTML = `
    <div class="bg-slate-50 rounded-xl p-3.5"><span class="text-xs text-slate-500 block">Booking ID</span><strong>${booking.id}</strong></div>
    <div class="bg-slate-50 rounded-xl p-3.5"><span class="text-xs text-slate-500 block">Payment Reference</span><strong class="font-mono">${booking.reference}</strong></div>
    <div class="bg-slate-50 rounded-xl p-3.5"><span class="text-xs text-slate-500 block">Student</span><strong>${student.name} (${student.regNo})</strong></div>
    <div class="bg-slate-50 rounded-xl p-3.5"><span class="text-xs text-slate-500 block">Hostel &amp; Room</span><strong>${hostel?.name || ''} — ${room?.roomNumber || ''}</strong></div>
    <div class="bg-slate-50 rounded-xl p-3.5"><span class="text-xs text-slate-500 block">Amount Paid</span><strong class="text-emerald-700">${formatNaira(booking.amount)}</strong></div>
    <div class="bg-slate-50 rounded-xl p-3.5"><span class="text-xs text-slate-500 block">Verified Timestamp</span><strong>${booking.paidAt}</strong></div>
  `;
  document.getElementById('receiptCardContainer').classList.remove('hidden');
}

function renderManagerTab() {
  if (!['manager', 'admin'].includes(state.authenticatedRole)) return;
  const readOnlyAdmin = isAdminReadOnly();
  const managedHostels = getManagedHostels();

  document.getElementById('managerAddRoomPanel').classList.toggle('hidden', readOnlyAdmin);
  document.getElementById('managerOverviewColumn').className = readOnlyAdmin
    ? 'lg:col-span-3 space-y-6'
    : 'lg:col-span-2 space-y-6';
  document.getElementById('managerBookingsTitle').textContent = readOnlyAdmin
    ? 'All Student Booking Requests'
    : 'Incoming Student Booking Requests';
  document.getElementById('managerBookingsDescription').textContent = readOnlyAdmin
    ? 'Read-only overview of every booking, student, hostel, room, payment reference, and verification status.'
    : 'Review student reservations, inspect payment references, and approve or release held rooms.';
  document.getElementById('managerRoomsTitle').textContent = readOnlyAdmin
    ? 'All Rooms &amp; Hostel Details'
    : 'Managed Rooms &amp; Status Controls';
  document.getElementById('managerRoomsDescription').textContent = readOnlyAdmin
    ? 'Read-only overview of all rooms and hostels. Administrator console approval controls remain available separately.'
    : 'Edit listing details, cycle room status, or delete rooms from your hostels.';

  const select = document.getElementById('mgrHostelSelect');
  select.innerHTML = managedHostels.length
    ? managedHostels.map((h) => `<option value="${h.id}">${h.name} (${h.location}) ${h.approved ? '• Approved' : '• Pending'}</option>`).join('')
    : '<option value="" selected disabled>No hostels assigned — create a new hostel</option>';

  const managerBookings = readOnlyAdmin
    ? state.bookings
    : state.bookings.filter((b) => canManageBooking(b));
  const reqList = document.getElementById('managerRequestsList');
  if (!managerBookings.length) {
    reqList.innerHTML = `<div class="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">${readOnlyAdmin ? 'No booking requests in the system.' : 'No booking requests for your hostels.'}</div>`;
  } else {
    reqList.innerHTML = managerBookings.map((b) => {
      const room = getRoom(b.roomId);
      const hostel = room ? getHostel(room.hostelId) : null;
      const student = getStudent(b.studentEmail) || { name: 'Student', regNo: 'N/A', email: b.studentEmail, phone: 'N/A' };
      const isConfirmed = b.status === 'Confirmed';
      const isSubmitted = b.status === 'Payment Submitted';
      return `
        <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div class="space-y-1">
            <span class="font-mono font-bold text-slate-900">${b.id}</span> •
            <span class="font-semibold text-slate-800">${student.name} (${student.regNo})</span>
            ${readOnlyAdmin ? `<p class="text-slate-600">Email: ${student.email || b.studentEmail} • Phone: ${student.phone || 'N/A'}</p>` : ''}
            <p class="text-slate-600 font-medium mt-0.5">${hostel?.name || ''} — Room ${room?.roomNumber || ''} (${formatNaira(b.amount)})</p>
            <p class="text-slate-500">Status: <strong class="${isConfirmed ? 'text-emerald-700' : isSubmitted ? 'text-blue-700' : 'text-amber-700'}">${b.status}</strong> ${b.reference ? `• Ref: <span class="font-mono">${b.reference}</span>` : '• Ref: Not submitted'}${b.paidAt ? ` • Paid: ${b.paidAt}` : ''}</p>
          </div>
          ${readOnlyAdmin ? '' : `
            <div class="flex gap-2">
              ${isSubmitted ? `<button type="button" onclick="approveBookingByManager('${b.id}')" class="px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold hover:bg-emerald-800 transition">Approve Payment</button>` : ''}
              ${!isConfirmed ? `<button type="button" onclick="releaseBookingByManager('${b.id}')" class="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 font-semibold hover:bg-rose-50 transition">Release Booking</button>` : ''}
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  const roomList = document.getElementById('managerRoomsList');
  const managedRooms = readOnlyAdmin
    ? state.rooms
    : state.rooms.filter((room) => canManageRoom(room));
  if (!managedRooms.length) {
    roomList.innerHTML = `<div class="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">${readOnlyAdmin ? 'No room listings in the system.' : 'No room listings assigned to your account yet.'}</div>`;
    return;
  }

  roomList.innerHTML = managedRooms.map((room) => {
    const hostel = getHostel(room.hostelId);
    return `
      <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-sm font-bold text-slate-900">${hostel?.name || ''} — ${room.roomNumber} <span class="text-xs font-normal text-slate-500">(${room.roomType})</span></p>
          <p class="text-xs text-slate-600">${hostel?.location || ''} • ${hostel?.address || ''} • Manager: ${hostel?.manager || 'N/A'}</p>
          <p class="text-xs text-slate-600">${formatNaira(room.rent)} • ${room.amenities.join(', ')}</p>
          <p class="text-xs text-slate-600">Status: <strong>${room.status}</strong> • Hostel: <strong>${hostel?.approved ? 'Approved' : 'Pending Approval'}</strong></p>
        </div>
        ${readOnlyAdmin ? '<span class="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-slate-500">Read-only</span>' : `
          <div class="flex gap-2">
            <button type="button" onclick="openEditRoomModal(${room.id})" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 transition">Edit</button>
            <button type="button" onclick="cycleRoomStatus(${room.id})" class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 transition">Cycle Status</button>
            <button type="button" onclick="deleteRoomListing(${room.id})" class="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-700 transition">Delete</button>
          </div>
        `}
      </div>
    `;
  }).join('');
}

function approveBookingByManager(bookingId) {
  if (isAdminReadOnly()) {
    showToast('Administrators have read-only access to booking requests.', 'error');
    return;
  }
  if (!['manager', 'admin'].includes(state.authenticatedRole)) {
    showToast('Only a manager or administrator can verify payments.', 'error');
    return;
  }

  const b = state.bookings.find((x) => x.id === bookingId);
  if (!b || !canManageBooking(b)) {
    showToast('You can only manage bookings for hostels assigned to your account.', 'error');
    return;
  }
  if (b.status !== 'Payment Submitted' || !b.reference) {
    showToast('There is no submitted payment reference to verify for this booking.', 'error');
    return;
  }

  b.status = 'Confirmed';
  b.paidAt = new Date().toLocaleString();

  const r = getRoom(b.roomId);
  if (r) r.status = 'Booked';

  addLog(`Manager verified payment for ${b.id} (Ref: ${b.reference}); Room ${r?.roomNumber || ''} marked Booked.`);
  showToast(`Payment for ${b.id} approved. The student can now view the receipt.`, 'success');
  renderAll();
}

function releaseBookingByManager(bookingId) {
  if (isAdminReadOnly()) {
    showToast('Administrators have read-only access to booking requests.', 'error');
    return;
  }
  if (!['manager', 'admin'].includes(state.authenticatedRole)) {
    showToast('Only a manager or administrator can release bookings.', 'error');
    return;
  }
  const idx = state.bookings.findIndex((x) => x.id === bookingId);
  if (idx === -1) return;
  const b = state.bookings[idx];
  if (!canManageBooking(b)) {
    showToast('You can only manage bookings for hostels assigned to your account.', 'error');
    return;
  }
  const r = getRoom(b.roomId);
  if (r) r.status = 'Available';
  state.bookings.splice(idx, 1);
  addLog(`Manager released booking ${b.id}; Room ${r?.roomNumber || ''} restored to Available.`);
  showToast(`Booking ${b.id} released; room restored to Available.`, 'info');
  renderAll();
}

function openEditRoomModal(roomId) {
  if (isAdminReadOnly()) {
    showToast('Administrators have read-only access to room listings.', 'error');
    return;
  }
  const r = getRoom(roomId);
  if (!r) return;
  if (!canManageRoom(r)) {
    showToast('You can only edit rooms belonging to your hostels.', 'error');
    return;
  }
  document.getElementById('editRoomId').value = r.id;
  document.getElementById('editRoomNumber').value = r.roomNumber;
  document.getElementById('editRoomType').value = r.roomType;
  document.getElementById('editRentAmount').value = r.rent;
  document.getElementById('editAmenities').value = r.amenities.join(', ');
  document.getElementById('editRoomModal').classList.remove('hidden');
}

function closeEditRoomModal() {
  document.getElementById('editRoomModal').classList.add('hidden');
}

function cycleRoomStatus(roomId) {
  if (isAdminReadOnly()) {
    showToast('Administrators have read-only access to room listings.', 'error');
    return;
  }
  const room = getRoom(roomId);
  if (!room) return;
  if (!canManageRoom(room)) {
    showToast('You can only update rooms belonging to your hostels.', 'error');
    return;
  }
  const order = ['Available', 'Reserved', 'Booked'];
  room.status = order[(order.indexOf(room.status) + 1) % order.length];
  addLog(`Manager updated ${room.roomNumber} status to ${room.status}.`);
  renderAll();
}

function deleteRoomListing(roomId) {
  if (isAdminReadOnly()) {
    showToast('Administrators have read-only access to room listings.', 'error');
    return;
  }
  const idx = state.rooms.findIndex((r) => r.id === roomId);
  if (idx === -1) return;
  const r = state.rooms[idx];
  if (!canManageRoom(r)) {
    showToast('You can only delete rooms belonging to your hostels.', 'error');
    return;
  }
  state.rooms.splice(idx, 1);
  state.bookings = state.bookings.filter((b) => b.roomId !== roomId);
  addLog(`Manager deleted room ${r.roomNumber}.`);
  showToast(`Room ${r.roomNumber} deleted.`, 'info');
  renderAll();
}

function renderAdminTab() {
  const totalRooms = state.rooms.length;
  const approvedHostels = state.hostels.filter((h) => h.approved).length;
  const confirmedBookings = state.bookings.filter((b) => b.status === 'Confirmed').length;

  document.getElementById('adminMetricsRow').innerHTML = `
    <div class="bg-white border border-slate-200 rounded-2xl p-4"><span class="text-xs text-slate-500">Approved Hostels</span><p class="text-2xl font-bold text-slate-900 mt-1">${approvedHostels} / ${state.hostels.length}</p></div>
    <div class="bg-white border border-slate-200 rounded-2xl p-4"><span class="text-xs text-slate-500">Total Rooms</span><p class="text-2xl font-bold text-slate-900 mt-1">${totalRooms}</p></div>
    <div class="bg-white border border-slate-200 rounded-2xl p-4"><span class="text-xs text-slate-500">Confirmed Bookings</span><p class="text-2xl font-bold text-emerald-700 mt-1">${confirmedBookings}</p></div>
  `;

  document.getElementById('adminHostelsList').innerHTML = state.hostels.map((h) => `
    <div class="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center justify-between gap-3">
      <div>
        <p class="text-sm font-bold text-slate-900">${h.name}</p>
        <p class="text-xs text-slate-600">${h.location} • ${h.address} • Manager: ${h.manager}</p>
      </div>
      <button type="button" onclick="toggleHostelApproval(${h.id})" class="px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
        h.approved ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-emerald-700 text-white hover:bg-emerald-800'
      }">
        ${h.approved ? 'Approved (Click to Revoke)' : 'Approve Hostel'}
      </button>
    </div>
  `).join('');

  document.getElementById('adminActivityLog').innerHTML = state.logs.map((entry) => `
    <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700">${entry}</div>
  `).join('');
}

function toggleHostelApproval(hostelId) {
  const hostel = getHostel(hostelId);
  if (!hostel) return;
  hostel.approved = !hostel.approved;
  addLog(`Admin ${hostel.approved ? 'approved' : 'revoked approval for'} ${hostel.name}.`);
  showToast(`${hostel.name} is now ${hostel.approved ? 'Approved' : 'Pending Approval'}.`, 'info');
  renderAll();
}

function renderAll() {
  updateSessionHeader();
  renderSearchTab();
  renderAccountTab();
  if (state.authenticatedRole === 'manager' || state.authenticatedRole === 'admin') renderManagerTab();
  if (state.authenticatedRole === 'admin') renderAdminTab();
}

document.getElementById('openStudentAuthBtn').addEventListener('click', () => openAuthModal('student'));
document.getElementById('openRoleAuthBtn').addEventListener('click', () => openAuthModal('manager'));
document.getElementById('closeRoleAuthModalBtn').addEventListener('click', closeAuthModal);
document.getElementById('closeEditRoomModalBtn').addEventListener('click', closeEditRoomModal);
document.getElementById('signOutRoleBtn').addEventListener('click', handleSignOut);

document.querySelectorAll('.quick-demo-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const role = btn.dataset.demoRole;
    document.getElementById('authTargetRole').value = role;
    if (role === 'manager') document.getElementById('authEmailInput').value = 'manager@victoryannex.ng';
    else if (role === 'admin') document.getElementById('authEmailInput').value = 'admin@unizik.edu.ng';
    else document.getElementById('authEmailInput').value = 'chidi.okafor@stu.unizik.edu.ng';
  });
});

document.getElementById('roleLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const targetRole = document.getElementById('authTargetRole').value;
  const email = document.getElementById('authEmailInput').value.trim();
  handleRoleAuthenticate(targetRole, email);
});

document.getElementById('editRoomForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (isAdminReadOnly()) {
    showToast('Administrators have read-only access to room listings.', 'error');
    closeEditRoomModal();
    return;
  }
  const roomId = Number(document.getElementById('editRoomId').value);
  const r = getRoom(roomId);
  if (!r) return;
  if (!canManageRoom(r)) {
    showToast('You can only edit rooms belonging to your hostels.', 'error');
    closeEditRoomModal();
    return;
  }
  r.roomNumber = document.getElementById('editRoomNumber').value.trim();
  r.roomType = document.getElementById('editRoomType').value;
  r.rent = Number(document.getElementById('editRentAmount').value);
  r.amenities = document.getElementById('editAmenities').value.split(',').map((s) => s.trim()).filter(Boolean);
  addLog(`Manager updated room ${r.roomNumber} details.`);
  showToast(`Updated room ${r.roomNumber}.`, 'success');
  closeEditRoomModal();
  renderAll();
});

document.querySelectorAll('.main-tab').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('closeToastBtn').addEventListener('click', () => document.getElementById('toastBanner').classList.add('hidden'));
document.getElementById('closeReceiptBtn').addEventListener('click', () => document.getElementById('receiptCardContainer').classList.add('hidden'));

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  state = structuredClone(INITIAL_STATE);
  document.getElementById('receiptCardContainer').classList.add('hidden');
  showToast('Prototype state reset to default listings and bookings.', 'info');
  updateSessionHeader();
  switchTab('search');
});

const slider = document.getElementById('filterMaxPriceSlider');
const priceInput = document.getElementById('filterMaxPriceInput');
const priceLabel = document.getElementById('priceDisplayLabel');
slider.addEventListener('input', () => {
  priceInput.value = slider.value;
  priceLabel.textContent = formatNaira(slider.value);
  renderSearchTab();
});
priceInput.addEventListener('input', () => {
  slider.value = priceInput.value;
  priceLabel.textContent = formatNaira(priceInput.value);
  renderSearchTab();
});

['filterLocation', 'filterStatus'].forEach((id) => document.getElementById(id).addEventListener('change', renderSearchTab));
document.querySelectorAll('.amenity-cb').forEach((cb) => cb.addEventListener('change', renderSearchTab));

document.getElementById('authModeLogin').addEventListener('click', () => {
  document.getElementById('studentLoginForm').classList.remove('hidden');
  document.getElementById('studentRegisterForm').classList.add('hidden');
  document.getElementById('authModeLogin').className = 'auth-mode-btn px-2.5 py-1 rounded-md font-semibold bg-white text-slate-900 shadow-sm';
  document.getElementById('authModeRegister').className = 'auth-mode-btn px-2.5 py-1 rounded-md font-semibold text-slate-600';
});

document.getElementById('authModeRegister').addEventListener('click', () => {
  document.getElementById('studentLoginForm').classList.add('hidden');
  document.getElementById('studentRegisterForm').classList.remove('hidden');
  document.getElementById('authModeRegister').className = 'auth-mode-btn px-2.5 py-1 rounded-md font-semibold bg-white text-slate-900 shadow-sm';
  document.getElementById('authModeLogin').className = 'auth-mode-btn px-2.5 py-1 rounded-md font-semibold text-slate-600';
});

document.getElementById('studentLoginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  handleRoleAuthenticate('student', email);
});

document.getElementById('studentRegisterForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('regName').value.trim();
  const regNo = document.getElementById('regRegNo').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const phone = document.getElementById('regPhone').value.trim();
  const existing = state.students.find((s) => s.email.toLowerCase() === email);
  if (existing) {
    existing.name = name;
    existing.regNo = regNo;
    existing.phone = phone;
  } else {
    state.students.push({ name, regNo, email, phone });
  }
  state.currentStudentEmail = email;
  state.authenticatedRole = 'student';
  state.authenticatedUser = getStudent(email);
  state.activeRole = 'student';
  addLog(`New student account registered: ${name} (${regNo}).`);
  showToast(`Account created and signed in as ${name}.`, 'success');
  updateSessionHeader();
  renderAll();
});

document.getElementById('mgrCreateNewHostel').addEventListener('change', (e) => {
  document.getElementById('newHostelFields').classList.toggle('hidden', !e.target.checked);
});

document.getElementById('managerAddRoomForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (isAdminReadOnly()) {
    showToast('Administrators cannot add hostels or rooms.', 'error');
    return;
  }
  let hostelId = Number(document.getElementById('mgrHostelSelect').value);
  if (document.getElementById('mgrCreateNewHostel').checked) {
    const name = document.getElementById('newHostelName').value.trim() || 'New Student Lodge';
    const location = document.getElementById('newHostelLocation').value;
    const address = document.getElementById('newHostelAddress').value.trim() || `${location}, Awka`;
    hostelId = Math.max(0, ...state.hostels.map((h) => h.id)) + 1;
    state.hostels.push({
      id: hostelId,
      name,
      location,
      address,
      manager: state.authenticatedUser?.name || 'Hostel Manager',
      managerEmail: state.authenticatedUser?.email || '',
      approved: false,
    });
    addLog(`New hostel "${name}" created by ${state.authenticatedUser?.email || 'manager'} in ${location} (awaiting Admin approval).`);
  } else {
    const selectedHostel = getHostel(hostelId);
    if (!selectedHostel || !canManageHostel(selectedHostel)) {
      showToast('Please select a hostel assigned to your manager account, or create a new hostel.', 'error');
      return;
    }
  }

  const roomNumber = document.getElementById('mgrRoomNumber').value.trim();
  const roomType = document.getElementById('mgrRoomType').value;
  const rent = Number(document.getElementById('mgrRentAmount').value);
  const amenities = document.getElementById('mgrAmenities').value.split(',').map((s) => s.trim()).filter(Boolean);
  const roomId = Math.max(100, ...state.rooms.map((r) => r.id)) + 1;

  state.rooms.push({ id: roomId, hostelId, roomNumber, roomType, rent, amenities, status: 'Available' });
  const hostel = getHostel(hostelId);
  addLog(`Room ${roomNumber} added to ${hostel?.name || 'Hostel'} at ${formatNaira(rent)}.`);
  showToast(`Added ${roomNumber} to ${hostel?.name || 'Hostel'}.`, 'success');
  e.target.reset();
  document.getElementById('newHostelFields').classList.add('hidden');
  renderAll();
});

updateSessionHeader();
switchTab('search');
