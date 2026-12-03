import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  afterEach(() => vi.restoreAllMocks());

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders the clinic dashboard', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Bienvenido');
  });

  it('adds a valid appointment to the local agenda', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.appointmentForm.setValue({
      patient: 'Andrea García',
      specialty: 'Cardiología',
      date: '2026-11-07',
      time: '09:00',
      reason: 'Control',
    });

    app.saveAppointment();

    expect(app.appointments().length).toBe(7);
    expect(app.appointments()[6].patient).toBe('Andrea García');
    expect(app.activeSection()).toBe('citas');
  });

  it('restocks a medicine in the local inventory', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const originalStock = app.inventory()[0].stock;

    app.restock(1);

    expect(app.inventory()[0].stock).toBe(originalStock + 20);
  });

  it('adds and deletes inventory items', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.openEntryForm('farmacia');
    app.inventoryForm.setValue({
      name: 'Vitamina C',
      presentation: '500 mg · Caja x 30',
      stock: 25,
      minimum: 10,
      price: 8.5,
    });

    app.saveEntry();
    expect(app.inventory().at(-1)?.name).toBe('Vitamina C');

    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    const item = app.inventory().at(-1)!;
    app.deleteInventoryItem(item.id);
    expect(app.inventory().some(entry => entry.id === item.id)).toBe(false);
  });

  it('adds a laboratory order and a user', () => {
    const app = TestBed.createComponent(App).componentInstance;
    app.openEntryForm('historial');
    app.recordForm.setValue({
      patient: 'Andrea García',
      diagnosis: 'Control preventivo',
      code: 'Z00.0',
      date: '2026-11-12',
    });
    app.saveEntry();
    expect(app.clinicalRecords().at(-1)?.diagnosis).toBe('Control preventivo');

    app.openEntryForm('laboratorio');
    app.labForm.setValue({
      patient: 'Andrea García',
      test: 'Hemograma',
      doctor: 'Dr. Mateo Salas',
      date: '2026-11-12',
    });
    app.saveEntry();
    expect(app.labOrders().at(-1)?.test).toBe('Hemograma');

    app.openEntryForm('usuarios');
    app.userForm.setValue({
      name: 'Andrea García',
      email: 'andrea@medicare.demo',
      role: 'MÉDICO',
      specialty: 'Pediatría',
    });
    app.saveEntry();
    expect(app.users().at(-1)?.email).toBe('andrea@medicare.demo');
  });

  it('deletes appointments, clinical records, laboratory orders, and users after confirmation', () => {
    const app = TestBed.createComponent(App).componentInstance;
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);

    app.deleteAppointment(app.appointments()[0].id);
    app.deleteClinicalRecord(app.clinicalRecords()[0].id);
    app.deleteLabOrder(app.labOrders()[0].id);
    app.deleteUser(app.users()[0].email);

    expect(app.appointments()).toHaveLength(5);
    expect(app.clinicalRecords()).toHaveLength(3);
    expect(app.labOrders()).toHaveLength(3);
    expect(app.users()).toHaveLength(3);
  });
});
