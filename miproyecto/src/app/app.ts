import { Component, computed, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type SectionId = 'dashboard' | 'citas' | 'historial' | 'laboratorio' | 'farmacia' | 'reportes' | 'usuarios';
type AppointmentStatus = 'pending' | 'confirmed' | 'done' | 'cancelled';
type LabStatus = 'requested' | 'processing' | 'ready';

interface Appointment {
  id: number;
  patient: string;
  initials: string;
  avatarClass: string;
  doctor: string;
  specialty: string;
  date: string;
  dateLabel: string;
  time: string;
  duration: string;
  status: AppointmentStatus;
  reason: string;
}

interface InventoryItem {
  id: number;
  name: string;
  presentation: string;
  stock: number;
  minimum: number;
  price: number;
}

interface ClinicalRecord {
  id: number;
  patient: string;
  initials: string;
  avatarClass: string;
  date: string;
  doctor: string;
  diagnosis: string;
  code: string;
}

interface LabOrder {
  id: number;
  patient: string;
  initials: string;
  avatarClass: string;
  test: string;
  doctor: string;
  date: string;
  status: LabStatus;
}

interface ClinicUser {
  name: string;
  initials: string;
  avatarClass: string;
  email: string;
  role: string;
  specialty: string;
}

function localDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly formBuilder = new FormBuilder();
  readonly isAuthenticated = signal(false);
  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  readonly activeSection = signal<SectionId>('dashboard');
  readonly menuOpen = signal(false);
  readonly searchQuery = signal('');
  readonly appointmentFilter = signal<'all' | AppointmentStatus>('all');
  readonly appointmentFilterOpen = signal(false);
  readonly appointmentModalOpen = signal(false);
  readonly entrySection = signal<'historial' | 'laboratorio' | 'farmacia' | 'usuarios' | null>(null);
  readonly selectedClinicalRecord = signal<ClinicalRecord | null>(null);
  readonly selectedLabOrder = signal<LabOrder | null>(null);
  readonly labPeriodOpen = signal(false);
  readonly labPeriod = signal<'7' | '30' | 'all'>('7');
  readonly guideOpen = signal(false);
  readonly activityOpen = signal(false);
  readonly toastMessage = signal('');
  readonly minimumDate = localDateString(new Date());
  readonly todayLabel = new Intl.DateTimeFormat('es-PE', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date());
  readonly todayLong = new Intl.DateTimeFormat('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  readonly navigation: { id: SectionId; label: string; icon: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '⌂' },
    { id: 'citas', label: 'Citas médicas', icon: '▦' },
    { id: 'historial', label: 'Historial clínico', icon: '▤' },
    { id: 'laboratorio', label: 'Laboratorio', icon: '⚗' },
    { id: 'farmacia', label: 'Farmacia', icon: '✚' },
    { id: 'reportes', label: 'Reportes', icon: '▥' },
    { id: 'usuarios', label: 'Usuarios', icon: '♙' },
  ];

  readonly appointments = signal<Appointment[]>([
    { id: 1, patient: 'Sofía Herrera', initials: 'SH', avatarClass: 'avatar-rose', doctor: 'Dr. Mateo Salas', specialty: 'Medicina general', date: '2026-11-04', dateLabel: '04 nov 2026', time: '09:00', duration: '30 min', status: 'confirmed', reason: 'Control general' },
    { id: 2, patient: 'Javier Morales', initials: 'JM', avatarClass: 'avatar-blue', doctor: 'Dra. Elena Cruz', specialty: 'Cardiología', date: '2026-11-04', dateLabel: '04 nov 2026', time: '09:30', duration: '45 min', status: 'pending', reason: 'Evaluación cardiológica' },
    { id: 3, patient: 'Camila Torres', initials: 'CT', avatarClass: 'avatar-peach', doctor: 'Dra. Valeria Ríos', specialty: 'Dermatología', date: '2026-11-04', dateLabel: '04 nov 2026', time: '10:00', duration: '30 min', status: 'confirmed', reason: 'Consulta dermatológica' },
    { id: 4, patient: 'Diego Castillo', initials: 'DC', avatarClass: 'avatar-purple', doctor: 'Dr. Mateo Salas', specialty: 'Medicina general', date: '2026-11-04', dateLabel: '04 nov 2026', time: '10:30', duration: '30 min', status: 'done', reason: 'Seguimiento' },
    { id: 5, patient: 'Lucía Fernández', initials: 'LF', avatarClass: 'avatar-mint', doctor: 'Dra. Elena Cruz', specialty: 'Cardiología', date: '2026-11-05', dateLabel: '05 nov 2026', time: '11:00', duration: '45 min', status: 'pending', reason: 'Control de presión' },
    { id: 6, patient: 'Andrés Vega', initials: 'AV', avatarClass: 'avatar-yellow', doctor: 'Dra. Valeria Ríos', specialty: 'Dermatología', date: '2026-11-06', dateLabel: '06 nov 2026', time: '12:00', duration: '30 min', status: 'confirmed', reason: 'Evaluación de piel' },
  ]);

  readonly inventory = signal<InventoryItem[]>([
    { id: 1, name: 'Paracetamol', presentation: '500 mg · Caja x 100', stock: 8, minimum: 20, price: 12.5 },
    { id: 2, name: 'Ibuprofeno', presentation: '400 mg · Caja x 50', stock: 14, minimum: 15, price: 18.9 },
    { id: 3, name: 'Amoxicilina', presentation: '500 mg · Caja x 21', stock: 42, minimum: 15, price: 26 },
    { id: 4, name: 'Loratadina', presentation: '10 mg · Caja x 30', stock: 6, minimum: 12, price: 9.5 },
    { id: 5, name: 'Omeprazol', presentation: '20 mg · Caja x 30', stock: 36, minimum: 15, price: 14 },
  ]);

  readonly specialtyOptions = ['Medicina general', 'Cardiología', 'Dermatología', 'Pediatría', 'Traumatología'];
  readonly timeOptions = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00'];
  readonly specialties = [
    { name: 'Medicina general', percent: 35, total: 87, color: '#41bfa2' },
    { name: 'Cardiología', percent: 25, total: 62, color: '#8884e8' },
    { name: 'Dermatología', percent: 20, total: 50, color: '#f5ad74' },
    { name: 'Pediatría', percent: 12, total: 30, color: '#6ca4e8' },
    { name: 'Otras', percent: 8, total: 19, color: '#d8dce6' },
  ];
  readonly reportBars = [
    { week: 'Sem. 1', booked: 64, completed: 47 },
    { week: 'Sem. 2', booked: 82, completed: 67 },
    { week: 'Sem. 3', booked: 71, completed: 59 },
    { week: 'Sem. 4', booked: 94, completed: 78 },
  ];
  readonly clinicalRecords = signal<ClinicalRecord[]>([
    { id: 1, patient: 'Sofía Herrera', initials: 'SH', avatarClass: 'avatar-rose', date: '04 nov 2026', doctor: 'Dr. Mateo Salas', diagnosis: 'Rinofaringitis aguda', code: 'J00' },
    { id: 2, patient: 'Javier Morales', initials: 'JM', avatarClass: 'avatar-blue', date: '03 nov 2026', doctor: 'Dra. Elena Cruz', diagnosis: 'Hipertensión esencial', code: 'I10' },
    { id: 3, patient: 'Camila Torres', initials: 'CT', avatarClass: 'avatar-peach', date: '02 nov 2026', doctor: 'Dra. Valeria Ríos', diagnosis: 'Dermatitis de contacto', code: 'L23.9' },
    { id: 4, patient: 'Diego Castillo', initials: 'DC', avatarClass: 'avatar-purple', date: '01 nov 2026', doctor: 'Dr. Mateo Salas', diagnosis: 'Cefalea', code: 'R51' },
  ]);
  readonly labOrders = signal<LabOrder[]>([
    { id: 1, patient: 'Javier Morales', initials: 'JM', avatarClass: 'avatar-blue', test: 'Hemograma completo', doctor: 'Dra. Elena Cruz', date: '04 nov 2026', status: 'ready' },
    { id: 2, patient: 'Sofía Herrera', initials: 'SH', avatarClass: 'avatar-rose', test: 'Perfil lipídico', doctor: 'Dr. Mateo Salas', date: '04 nov 2026', status: 'processing' },
    { id: 3, patient: 'Andrés Vega', initials: 'AV', avatarClass: 'avatar-yellow', test: 'Glucosa en ayunas', doctor: 'Dra. Valeria Ríos', date: '03 nov 2026', status: 'requested' },
    { id: 4, patient: 'Lucía Fernández', initials: 'LF', avatarClass: 'avatar-mint', test: 'Examen completo de orina', doctor: 'Dra. Elena Cruz', date: '03 nov 2026', status: 'ready' },
  ]);
  readonly users = signal<ClinicUser[]>([
    { name: 'Valeria Ríos', initials: 'VR', avatarClass: 'avatar-purple', email: 'valeria.rios@medicare.demo', role: 'ADMIN', specialty: 'Administración' },
    { name: 'Mateo Salas', initials: 'MS', avatarClass: 'avatar-blue', email: 'mateo.salas@medicare.demo', role: 'MÉDICO', specialty: 'Medicina general' },
    { name: 'Elena Cruz', initials: 'EC', avatarClass: 'avatar-rose', email: 'elena.cruz@medicare.demo', role: 'MÉDICO', specialty: 'Cardiología' },
    { name: 'Ana Paredes', initials: 'AP', avatarClass: 'avatar-mint', email: 'ana.paredes@medicare.demo', role: 'RECEPCIÓN', specialty: 'Admisión' },
  ]);

  readonly appointmentForm = this.formBuilder.nonNullable.group({
    patient: ['', [Validators.required, Validators.minLength(3)]],
    specialty: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    reason: ['', Validators.required],
  });
  readonly inventoryForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    presentation: ['', Validators.required],
    stock: [0, [Validators.required, Validators.min(0)]],
    minimum: [0, [Validators.required, Validators.min(0)]],
    price: [0, [Validators.required, Validators.min(0)]],
  });
  readonly recordForm = this.formBuilder.nonNullable.group({
    patient: ['', [Validators.required, Validators.minLength(3)]],
    diagnosis: ['', Validators.required],
    code: ['', Validators.required],
    date: [this.minimumDate, Validators.required],
  });
  readonly labForm = this.formBuilder.nonNullable.group({
    patient: ['', [Validators.required, Validators.minLength(3)]],
    test: ['', Validators.required],
    doctor: ['', Validators.required],
    date: [this.minimumDate, Validators.required],
  });
  readonly userForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['', Validators.required],
    specialty: ['', Validators.required],
  });
  readonly doctorOptions = ['Dr. Mateo Salas', 'Dra. Elena Cruz', 'Dra. Valeria Ríos'];
  readonly userRoleOptions = ['MÉDICO', 'RECEPCIÓN', 'ADMIN'];

  readonly pageTitle = computed(() => this.navigation.find(item => item.id === this.activeSection())?.label ?? 'Dashboard');
  readonly lowStockCount = computed(() => this.inventory().filter(item => item.stock <= item.minimum).length);
  readonly totalStock = computed(() => this.inventory().reduce((total, item) => total + item.stock, 0));
  readonly todayAppointmentsCount = computed(() => this.appointments().filter(item => item.date === this.minimumDate && item.status !== 'cancelled').length);
  readonly upcomingAppointments = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase('es');
    return this.appointments()
      .filter(item => item.status !== 'cancelled' && (!query || `${item.patient} ${item.doctor} ${item.specialty}`.toLocaleLowerCase('es').includes(query)))
      .slice(0, 4);
  });
  readonly filteredAppointments = computed(() => {
    const query = this.searchQuery().trim().toLocaleLowerCase('es');
    const filter = this.appointmentFilter();
    return this.appointments().filter(item =>
      (filter === 'all' || item.status === filter) &&
      (!query || `${item.patient} ${item.doctor} ${item.specialty} ${item.dateLabel}`.toLocaleLowerCase('es').includes(query)),
    );
  });

  navigate(section: SectionId): void {
    this.activeSection.set(section);
    this.menuOpen.set(false);
  }

  toggleMenu(): void {
    this.menuOpen.update(isOpen => !isOpen);
  }

  toggleAppointmentFilter(): void {
    this.appointmentFilterOpen.update(isOpen => !isOpen);
  }

  setAppointmentFilter(filter: 'all' | AppointmentStatus): void {
    this.appointmentFilter.set(filter);
    this.appointmentFilterOpen.set(false);
  }

  openAppointmentForm(): void {
    this.appointmentForm.reset();
    this.appointmentModalOpen.set(true);
  }

  closeAppointmentForm(): void {
    this.appointmentModalOpen.set(false);
  }

  openEntryForm(section: 'historial' | 'laboratorio' | 'farmacia' | 'usuarios'): void {
    this.inventoryForm.reset();
    this.recordForm.reset({ patient: '', diagnosis: '', code: '', date: this.minimumDate });
    this.labForm.reset({ patient: '', test: '', doctor: '', date: this.minimumDate });
    this.userForm.reset();
    this.entrySection.set(section);
  }

  closeEntryForm(): void {
    this.entrySection.set(null);
  }

  openClinicalRecord(record: ClinicalRecord): void {
    this.selectedClinicalRecord.set(record);
  }

  closeClinicalRecord(): void {
    this.selectedClinicalRecord.set(null);
  }

  openLabResult(order: LabOrder): void {
    if (order.status === 'ready') {
      this.selectedLabOrder.set(order);
    }
  }

  closeLabResult(): void {
    this.selectedLabOrder.set(null);
  }

  toggleLabPeriod(): void {
    this.labPeriodOpen.update(isOpen => !isOpen);
  }

  setLabPeriod(period: '7' | '30' | 'all'): void {
    this.labPeriod.set(period);
    this.labPeriodOpen.set(false);
  }

  openGuide(): void {
    this.guideOpen.set(true);
  }

  closeGuide(): void {
    this.guideOpen.set(false);
  }

  openActivity(): void {
    this.activityOpen.set(true);
  }

  closeActivity(): void {
    this.activityOpen.set(false);
  }

  login(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isAuthenticated.set(true);
  }

  logout(): void {
    this.isAuthenticated.set(false);
    this.loginForm.reset();
  }

  saveEntry(): void {
    const section = this.entrySection();
    if (!section) return;

    const form = section === 'farmacia' ? this.inventoryForm
      : section === 'historial' ? this.recordForm
        : section === 'laboratorio' ? this.labForm
          : this.userForm;
    if (form.invalid) {
      form.markAllAsTouched();
      return;
    }

    if (section === 'farmacia') {
      const value = this.inventoryForm.getRawValue();
      this.inventory.update(items => [...items, {
        id: this.nextId(items),
        name: value.name.trim(),
        presentation: value.presentation.trim(),
        stock: value.stock,
        minimum: value.minimum,
        price: value.price,
      }]);
      this.showToast(`${value.name.trim()} agregado al inventario.`);
    } else if (section === 'historial') {
      const value = this.recordForm.getRawValue();
      const patient = value.patient.trim();
      this.clinicalRecords.update(items => [...items, {
        id: this.nextId(items),
        patient,
        initials: this.initialsFor(patient),
        avatarClass: 'avatar-mint',
        date: this.formatDate(value.date),
        doctor: 'Dra. Valeria Ríos',
        diagnosis: value.diagnosis.trim(),
        code: value.code.trim().toLocaleUpperCase('es'),
      }]);
      this.showToast(`Registro clínico de ${patient} agregado.`);
    } else if (section === 'laboratorio') {
      const value = this.labForm.getRawValue();
      const patient = value.patient.trim();
      this.labOrders.update(items => [...items, {
        id: this.nextId(items),
        patient,
        initials: this.initialsFor(patient),
        avatarClass: 'avatar-mint',
        test: value.test.trim(),
        doctor: value.doctor,
        date: this.formatDate(value.date),
        status: 'requested',
      }]);
      this.showToast(`Orden de ${value.test.trim()} agregada.`);
    } else {
      const value = this.userForm.getRawValue();
      const name = value.name.trim();
      this.users.update(items => [...items, {
        name,
        initials: this.initialsFor(name),
        avatarClass: 'avatar-mint',
        email: value.email.trim(),
        role: value.role,
        specialty: value.specialty.trim(),
      }]);
      this.showToast(`Usuario ${name} agregado al equipo.`);
    }

    this.closeEntryForm();
  }

  saveAppointment(): void {
    if (this.appointmentForm.invalid) {
      this.appointmentForm.markAllAsTouched();
      return;
    }

    const value = this.appointmentForm.getRawValue();
    const patientName = value.patient.trim();
    const nameParts = patientName.split(/\s+/);
    const initials = nameParts.slice(0, 2).map(part => part[0]?.toLocaleUpperCase('es') ?? '').join('');
    const date = new Date(`${value.date}T12:00:00`);
    const dateLabel = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
    const doctor = value.specialty === 'Cardiología' ? 'Dra. Elena Cruz'
      : value.specialty === 'Dermatología' ? 'Dra. Valeria Ríos'
        : 'Dr. Mateo Salas';
    const appointment: Appointment = {
      id: Math.max(0, ...this.appointments().map(item => item.id)) + 1,
      patient: patientName,
      initials,
      avatarClass: 'avatar-mint',
      doctor,
      specialty: value.specialty,
      date: value.date,
      dateLabel,
      time: value.time,
      duration: '30 min',
      status: 'pending',
      reason: value.reason.trim(),
    };

    this.appointments.update(items => [...items, appointment].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)));
    this.appointmentModalOpen.set(false);
    this.appointmentFilter.set('all');
    this.activeSection.set('citas');
    this.showToast(`Cita de ${patientName} agregada a la agenda.`);
  }

  cancelAppointment(id: number): void {
    this.appointments.update(items => items.map(item => item.id === id ? { ...item, status: 'cancelled' } : item));
    this.showToast('La cita se marcó como cancelada.');
  }

  deleteAppointment(id: number): void {
    const appointment = this.appointments().find(item => item.id === id);
    if (!appointment || !this.confirmDelete(`¿Eliminar definitivamente la cita de ${appointment.patient}?`)) return;
    this.appointments.update(items => items.filter(item => item.id !== id));
    this.showToast('La cita se eliminó de la agenda.');
  }

  restock(id: number): void {
    this.inventory.update(items => items.map(item => item.id === id ? { ...item, stock: item.stock + 20 } : item));
    this.showToast('Se agregaron 20 unidades al inventario.');
  }

  deleteInventoryItem(id: number): void {
    const item = this.inventory().find(entry => entry.id === id);
    if (!item || !this.confirmDelete(`¿Eliminar ${item.name} del inventario?`)) return;
    this.inventory.update(items => items.filter(entry => entry.id !== id));
    this.showToast(`${item.name} eliminado del inventario.`);
  }

  deleteClinicalRecord(id: number): void {
    const record = this.clinicalRecords().find(item => item.id === id);
    if (!record || !this.confirmDelete(`¿Eliminar el registro clínico de ${record.patient}?`)) return;
    this.clinicalRecords.update(items => items.filter(item => item.id !== id));
    this.showToast('El registro clínico se eliminó.');
  }

  deleteLabOrder(id: number): void {
    const order = this.labOrders().find(item => item.id === id);
    if (!order || !this.confirmDelete(`¿Eliminar la orden de ${order.test} para ${order.patient}?`)) return;
    this.labOrders.update(items => items.filter(item => item.id !== id));
    this.showToast('La orden de laboratorio se eliminó.');
  }

  deleteUser(email: string): void {
    const user = this.users().find(item => item.email === email);
    if (!user || !this.confirmDelete(`¿Eliminar al usuario ${user.name}?`)) return;
    this.users.update(items => items.filter(item => item.email !== email));
    this.showToast(`Usuario ${user.name} eliminado.`);
  }

  countByStatus(status: AppointmentStatus): number {
    return this.appointments().filter(item => item.status === status).length;
  }

  activeLabCount(): number {
    return this.labOrders().filter(order => order.status === 'processing').length;
  }

  labCount(status: LabStatus): number {
    return this.labOrders().filter(order => order.status === status).length;
  }

  statusLabel(status: AppointmentStatus): string {
    return { pending: 'Pendiente', confirmed: 'Confirmada', done: 'Atendida', cancelled: 'Cancelada' }[status];
  }

  statusClass(status: AppointmentStatus): string {
    return `status-${status}`;
  }

  labStatusLabel(status: LabStatus): string {
    return { requested: 'Solicitado', processing: 'En proceso', ready: 'Completado' }[status];
  }

  labStatusClass(status: LabStatus): string {
    return { requested: 'status-pending', processing: 'status-processing', ready: 'status-done' }[status];
  }

  private nextId(items: readonly { id: number }[]): number {
    return Math.max(0, ...items.map(item => item.id)) + 1;
  }

  private initialsFor(name: string): string {
    return name.split(/\s+/).slice(0, 2).map(part => part[0]?.toLocaleUpperCase('es') ?? '').join('');
  }

  private formatDate(value: string): string {
    return new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
      .format(new Date(`${value}T12:00:00`));
  }

  private confirmDelete(message: string): boolean {
    return globalThis.confirm(message);
  }

  showToast(message: string): void {
    this.toastMessage.set(message);
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }
    this.toastTimer = setTimeout(() => this.toastMessage.set(''), 3200);
  }
}
