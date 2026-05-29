import { useState } from "react";

const phases = [
  {
    id: 1,
    title: "Phase 1 — Project Setup",
    emoji: "⚙️",
    color: "#22c55e",
    description: "Configure pubspec.yaml, folder structure, and Firebase connection",
    steps: [
      {
        title: "1. Update pubspec.yaml",
        description: "Add all required dependencies to your Flutter project.",
        code: `name: sareeh
description: Sell your recyclable waste easily and transparently.
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter

  # Firebase
  firebase_core: ^2.24.2
  firebase_auth: ^4.16.0
  cloud_firestore: ^4.14.0
  firebase_messaging: ^14.7.10
  cloud_functions: ^4.6.0
  firebase_storage: ^11.6.0

  # Maps & Location
  google_maps_flutter: ^2.5.3
  geolocator: ^11.0.0
  geocoding: ^3.0.0

  # State Management
  flutter_riverpod: ^2.4.9
  riverpod_annotation: ^2.3.3

  # Navigation
  go_router: ^13.0.1

  # Utilities
  freezed_annotation: ^2.4.1
  json_annotation: ^4.8.1
  intl: ^0.19.0
  uuid: ^4.3.3

dev_dependencies:
  flutter_test:
    sdk: flutter
  build_runner: ^2.4.7
  freezed: ^2.4.6
  json_serializable: ^6.7.1
  riverpod_generator: ^2.3.9

flutter:
  uses-material-design: true
  assets:
    - assets/images/`,
        language: "yaml",
      },
      {
        title: "2. Create Folder Structure",
        description: "Create all folders inside your lib/ directory.",
        code: `lib/
├── core/
│   ├── constants/
│   │   ├── app_colors.dart
│   │   ├── app_strings.dart
│   │   └── app_theme.dart
│   ├── services/
│   │   └── firebase_service.dart
│   └── utils/
│       └── helpers.dart
│
├── models/
│   ├── user_model.dart
│   ├── order_model.dart
│   ├── material_item.dart
│   └── price_model.dart
│
├── features/
│   ├── auth/
│   │   ├── screens/
│   │   │   ├── splash_screen.dart
│   │   │   ├── login_screen.dart
│   │   │   └── role_selection_screen.dart
│   │   └── providers/
│   │       └── auth_provider.dart
│   │
│   ├── client/
│   │   ├── screens/
│   │   │   ├── client_home_screen.dart
│   │   │   ├── waste_calculator_screen.dart
│   │   │   ├── request_sareeh_screen.dart
│   │   │   ├── tracking_screen.dart
│   │   │   ├── receipt_screen.dart
│   │   │   ├── order_history_screen.dart
│   │   │   └── rating_screen.dart
│   │   └── providers/
│   │       └── client_provider.dart
│   │
│   ├── driver/
│   │   ├── screens/
│   │   │   ├── driver_dashboard_screen.dart
│   │   │   ├── order_details_screen.dart
│   │   │   ├── navigation_screen.dart
│   │   │   ├── weighing_screen.dart
│   │   │   └── earnings_screen.dart
│   │   └── providers/
│   │       └── driver_provider.dart
│   │
│   └── shared/
│       └── widgets/
│           ├── loading_widget.dart
│           └── error_widget.dart
│
├── repositories/
│   ├── auth_repository.dart
│   ├── orders_repository.dart
│   └── prices_repository.dart
│
├── providers/
│   └── app_providers.dart
│
└── main.dart`,
        language: "plaintext",
      },
      {
        title: "3. main.dart — App Entry Point",
        description: "Initialize Firebase and set up Riverpod at the root of your app.",
        code: `import 'package:flutter/material.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'core/constants/app_theme.dart';
import 'core/router/app_router.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp();
  runApp(
    const ProviderScope(
      child: SareehApp(),
    ),
  );
}

class SareehApp extends ConsumerWidget {
  const SareehApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);
    return MaterialApp.router(
      title: 'Sareeh سريح',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      routerConfig: router,
    );
  }
}`,
        language: "dart",
      },
      {
        title: "4. app_colors.dart — Brand Colors",
        description: "Define Sareeh's color palette for consistent styling.",
        code: `import 'package:flutter/material.dart';

class AppColors {
  // Primary
  static const Color primary = Color(0xFF2E7D32);       // Deep green
  static const Color primaryLight = Color(0xFF4CAF50);  // Light green
  static const Color primaryDark = Color(0xFF1B5E20);   // Dark green

  // Neutral
  static const Color dark = Color(0xFF1C1C1E);
  static const Color grey = Color(0xFF6B7280);
  static const Color lightGrey = Color(0xFFF3F4F6);
  static const Color white = Color(0xFFFFFFFF);

  // Semantic
  static const Color success = Color(0xFF22C55E);
  static const Color warning = Color(0xFFF59E0B);
  static const Color error = Color(0xFFEF4444);

  // Background
  static const Color background = Color(0xFFF9FAFB);
  static const Color cardBg = Color(0xFFFFFFFF);
}`,
        language: "dart",
      },
    ],
  },
  {
    id: 2,
    title: "Phase 2 — Models",
    emoji: "🗄️",
    color: "#3b82f6",
    description: "Define the data models that map to your Firestore collections",
    steps: [
      {
        title: "1. user_model.dart",
        description: "Represents both clients and drivers.",
        code: `import 'package:cloud_firestore/cloud_firestore.dart';

class UserModel {
  final String uid;
  final String name;
  final String phone;
  final String role; // 'client' or 'driver'
  final double rating;
  final String? vehicleType;
  final bool isOnline;
  final GeoPoint? location;
  final DateTime createdAt;

  UserModel({
    required this.uid,
    required this.name,
    required this.phone,
    required this.role,
    this.rating = 5.0,
    this.vehicleType,
    this.isOnline = false,
    this.location,
    required this.createdAt,
  });

  factory UserModel.fromMap(Map<String, dynamic> map) {
    return UserModel(
      uid: map['uid'] ?? '',
      name: map['name'] ?? '',
      phone: map['phone'] ?? '',
      role: map['role'] ?? 'client',
      rating: (map['rating'] ?? 5.0).toDouble(),
      vehicleType: map['vehicleType'],
      isOnline: map['isOnline'] ?? false,
      location: map['location'],
      createdAt: (map['createdAt'] as Timestamp).toDate(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'uid': uid,
      'name': name,
      'phone': phone,
      'role': role,
      'rating': rating,
      'vehicleType': vehicleType,
      'isOnline': isOnline,
      'location': location,
      'createdAt': Timestamp.fromDate(createdAt),
    };
  }
}`,
        language: "dart",
      },
      {
        title: "2. price_model.dart",
        description: "Represents a recyclable material and its current price.",
        code: `import 'package:cloud_firestore/cloud_firestore.dart';

class PriceModel {
  final String id;
  final String name;
  final String nameAr;
  final double pricePerKg;
  final String unit;
  final DateTime updatedAt;

  PriceModel({
    required this.id,
    required this.name,
    required this.nameAr,
    required this.pricePerKg,
    this.unit = 'KG',
    required this.updatedAt,
  });

  factory PriceModel.fromMap(String id, Map<String, dynamic> map) {
    return PriceModel(
      id: id,
      name: map['name'] ?? '',
      nameAr: map['nameAr'] ?? '',
      pricePerKg: (map['pricePerKg'] ?? 0).toDouble(),
      unit: map['unit'] ?? 'KG',
      updatedAt: (map['updatedAt'] as Timestamp).toDate(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'name': name,
      'nameAr': nameAr,
      'pricePerKg': pricePerKg,
      'unit': unit,
      'updatedAt': Timestamp.fromDate(updatedAt),
    };
  }
}`,
        language: "dart",
      },
      {
        title: "3. order_model.dart",
        description: "The core order model — tracks the full lifecycle.",
        code: `import 'package:cloud_firestore/cloud_firestore.dart';

class MaterialItem {
  final String material;
  final double weight;
  final double pricePerKg;
  final double subtotal;

  MaterialItem({
    required this.material,
    required this.weight,
    required this.pricePerKg,
    required this.subtotal,
  });

  factory MaterialItem.fromMap(Map<String, dynamic> map) {
    return MaterialItem(
      material: map['material'] ?? '',
      weight: (map['weight'] ?? 0).toDouble(),
      pricePerKg: (map['pricePerKg'] ?? 0).toDouble(),
      subtotal: (map['subtotal'] ?? 0).toDouble(),
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'material': material,
      'weight': weight,
      'pricePerKg': pricePerKg,
      'subtotal': subtotal,
    };
  }
}

class OrderModel {
  final String id;
  final String clientId;
  final String? driverId;
  final String status; // pending, accepted, on_the_way, arrived, weighing, completed
  final GeoPoint pickupLocation;
  final String pickupAddress;
  final List<MaterialItem> estimatedItems;
  final List<MaterialItem> actualItems;
  final double totalAmount;
  final double commission;
  final double netAmount;
  final String paymentMethod;
  final DateTime? scheduledTime;
  final DateTime createdAt;
  final DateTime? completedAt;
  final String? notes;

  OrderModel({
    required this.id,
    required this.clientId,
    this.driverId,
    required this.status,
    required this.pickupLocation,
    required this.pickupAddress,
    required this.estimatedItems,
    this.actualItems = const [],
    this.totalAmount = 0,
    this.commission = 0,
    this.netAmount = 0,
    this.paymentMethod = 'cash',
    this.scheduledTime,
    required this.createdAt,
    this.completedAt,
    this.notes,
  });

  factory OrderModel.fromMap(String id, Map<String, dynamic> map) {
    return OrderModel(
      id: id,
      clientId: map['clientId'] ?? '',
      driverId: map['driverId'],
      status: map['status'] ?? 'pending',
      pickupLocation: map['pickupLocation'],
      pickupAddress: map['pickupAddress'] ?? '',
      estimatedItems: (map['estimatedItems'] as List<dynamic>? ?? [])
          .map((e) => MaterialItem.fromMap(e))
          .toList(),
      actualItems: (map['actualItems'] as List<dynamic>? ?? [])
          .map((e) => MaterialItem.fromMap(e))
          .toList(),
      totalAmount: (map['totalAmount'] ?? 0).toDouble(),
      commission: (map['commission'] ?? 0).toDouble(),
      netAmount: (map['netAmount'] ?? 0).toDouble(),
      paymentMethod: map['paymentMethod'] ?? 'cash',
      scheduledTime: map['scheduledTime'] != null
          ? (map['scheduledTime'] as Timestamp).toDate()
          : null,
      createdAt: (map['createdAt'] as Timestamp).toDate(),
      completedAt: map['completedAt'] != null
          ? (map['completedAt'] as Timestamp).toDate()
          : null,
      notes: map['notes'],
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'clientId': clientId,
      'driverId': driverId,
      'status': status,
      'pickupLocation': pickupLocation,
      'pickupAddress': pickupAddress,
      'estimatedItems': estimatedItems.map((e) => e.toMap()).toList(),
      'actualItems': actualItems.map((e) => e.toMap()).toList(),
      'totalAmount': totalAmount,
      'commission': commission,
      'netAmount': netAmount,
      'paymentMethod': paymentMethod,
      'scheduledTime':
          scheduledTime != null ? Timestamp.fromDate(scheduledTime!) : null,
      'createdAt': Timestamp.fromDate(createdAt),
      'completedAt':
          completedAt != null ? Timestamp.fromDate(completedAt!) : null,
      'notes': notes,
    };
  }
}`,
        language: "dart",
      },
    ],
  },
  {
    id: 3,
    title: "Phase 3 — Authentication",
    emoji: "🔐",
    color: "#f59e0b",
    description: "Phone OTP login with Firebase Auth and role selection",
    steps: [
      {
        title: "1. auth_repository.dart",
        description: "Handles all Firebase Authentication logic.",
        code: `import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/user_model.dart';

class AuthRepository {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirebaseFirestore _firestore = FirebaseFirestore.instance;

  String? _verificationId;

  // Step 1: Send OTP
  Future<void> sendOtp({
    required String phoneNumber,
    required Function(String verificationId) onCodeSent,
    required Function(String error) onError,
  }) async {
    await _auth.verifyPhoneNumber(
      phoneNumber: phoneNumber, // e.g. "+201234567890"
      verificationCompleted: (PhoneAuthCredential credential) async {
        await _auth.signInWithCredential(credential);
      },
      verificationFailed: (FirebaseAuthException e) {
        onError(e.message ?? 'Verification failed');
      },
      codeSent: (String verificationId, int? resendToken) {
        _verificationId = verificationId;
        onCodeSent(verificationId);
      },
      codeAutoRetrievalTimeout: (String verificationId) {
        _verificationId = verificationId;
      },
    );
  }

  // Step 2: Verify OTP
  Future<UserCredential?> verifyOtp(String smsCode) async {
    if (_verificationId == null) return null;
    final credential = PhoneAuthProvider.credential(
      verificationId: _verificationId!,
      smsCode: smsCode,
    );
    return await _auth.signInWithCredential(credential);
  }

  // Step 3: Save user to Firestore
  Future<void> saveUser({
    required String uid,
    required String phone,
    required String name,
    required String role,
  }) async {
    final user = UserModel(
      uid: uid,
      name: name,
      phone: phone,
      role: role,
      createdAt: DateTime.now(),
    );
    await _firestore.collection('users').doc(uid).set(user.toMap());
  }

  // Get current user data
  Future<UserModel?> getCurrentUser() async {
    final uid = _auth.currentUser?.uid;
    if (uid == null) return null;
    final doc = await _firestore.collection('users').doc(uid).get();
    if (!doc.exists) return null;
    return UserModel.fromMap(doc.data()!);
  }

  // Check if user profile exists
  Future<bool> userExists(String uid) async {
    final doc = await _firestore.collection('users').doc(uid).get();
    return doc.exists;
  }

  User? get currentUser => _auth.currentUser;

  Stream<User?> get authStateChanges => _auth.authStateChanges();

  Future<void> logout() async => await _auth.signOut();
}`,
        language: "dart",
      },
      {
        title: "2. auth_provider.dart (Riverpod)",
        description: "State management for authentication.",
        code: `import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../repositories/auth_repository.dart';

// Auth Repository Provider
final authRepositoryProvider = Provider<AuthRepository>((ref) {
  return AuthRepository();
});

// Current Firebase User Stream
final authStateProvider = StreamProvider<User?>((ref) {
  return ref.watch(authRepositoryProvider).authStateChanges;
});

// Auth Notifier
class AuthNotifier extends StateNotifier<AsyncValue<void>> {
  final AuthRepository _repo;

  AuthNotifier(this._repo) : super(const AsyncValue.data(null));

  Future<void> sendOtp({
    required String phone,
    required Function(String) onCodeSent,
    required Function(String) onError,
  }) async {
    state = const AsyncValue.loading();
    try {
      await _repo.sendOtp(
        phoneNumber: phone,
        onCodeSent: (id) {
          state = const AsyncValue.data(null);
          onCodeSent(id);
        },
        onError: (err) {
          state = AsyncValue.error(err, StackTrace.current);
          onError(err);
        },
      );
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<bool> verifyOtp(String code) async {
    state = const AsyncValue.loading();
    try {
      final result = await _repo.verifyOtp(code);
      state = const AsyncValue.data(null);
      return result != null;
    } catch (e, st) {
      state = AsyncValue.error(e, st);
      return false;
    }
  }

  Future<void> saveUser({
    required String uid,
    required String phone,
    required String name,
    required String role,
  }) async {
    await _repo.saveUser(uid: uid, phone: phone, name: name, role: role);
  }

  Future<void> logout() async => await _repo.logout();
}

final authNotifierProvider =
    StateNotifierProvider<AuthNotifier, AsyncValue<void>>((ref) {
  return AuthNotifier(ref.watch(authRepositoryProvider));
});`,
        language: "dart",
      },
      {
        title: "3. login_screen.dart",
        description: "Phone number input + OTP verification UI.",
        code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants/app_colors.dart';
import '../providers/auth_provider.dart';

class LoginScreen extends ConsumerStatefulWidget {
  const LoginScreen({super.key});

  @override
  ConsumerState<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends ConsumerState<LoginScreen> {
  final _phoneController = TextEditingController();
  final _otpController = TextEditingController();
  bool _otpSent = false;
  bool _isLoading = false;

  @override
  void dispose() {
    _phoneController.dispose();
    _otpController.dispose();
    super.dispose();
  }

  Future<void> _sendOtp() async {
    setState(() => _isLoading = true);
    final phone = '+2\${_phoneController.text.trim()}'; // Egypt prefix
    await ref.read(authNotifierProvider.notifier).sendOtp(
      phone: phone,
      onCodeSent: (_) {
        setState(() { _otpSent = true; _isLoading = false; });
        ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('OTP sent!')));
      },
      onError: (err) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(err)));
      },
    );
  }

  Future<void> _verifyOtp() async {
    setState(() => _isLoading = true);
    final success = await ref.read(authNotifierProvider.notifier)
        .verifyOtp(_otpController.text.trim());
    setState(() => _isLoading = false);
    if (success && mounted) {
      // Navigate to role selection
      Navigator.pushReplacementNamed(context, '/role-selection');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: 60),
              // Logo / Title
              Text(
                'سريح',
                style: TextStyle(
                  fontSize: 48,
                  fontWeight: FontWeight.bold,
                  color: AppColors.primary,
                ),
              ),
              const Text(
                'Sell your waste, simply.',
                style: TextStyle(fontSize: 16, color: AppColors.grey),
              ),
              const SizedBox(height: 60),

              if (!_otpSent) ...[
                const Text('Phone Number',
                    style: TextStyle(fontWeight: FontWeight.w600)),
                const SizedBox(height: 8),
                TextField(
                  controller: _phoneController,
                  keyboardType: TextInputType.phone,
                  decoration: InputDecoration(
                    prefixText: '+20 ',
                    hintText: '01XXXXXXXXX',
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                    filled: true,
                    fillColor: AppColors.white,
                  ),
                ),
                const SizedBox(height: 24),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton(
                    onPressed: _isLoading ? null : _sendOtp,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: _isLoading
                        ? const CircularProgressIndicator(color: Colors.white)
                        : const Text('Send OTP',
                            style: TextStyle(fontSize: 16, color: Colors.white)),
                  ),
                ),
              ] else ...[
                const Text('Enter OTP',
                    style: TextStyle(fontWeight: FontWeight.w600)),
                const SizedBox(height: 8),
                TextField(
                  controller: _otpController,
                  keyboardType: TextInputType.number,
                  maxLength: 6,
                  decoration: InputDecoration(
                    hintText: '------',
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                    filled: true,
                    fillColor: AppColors.white,
                  ),
                ),
                const SizedBox(height: 24),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: ElevatedButton(
                    onPressed: _isLoading ? null : _verifyOtp,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: _isLoading
                        ? const CircularProgressIndicator(color: Colors.white)
                        : const Text('Verify',
                            style: TextStyle(fontSize: 16, color: Colors.white)),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}`,
        language: "dart",
      },
    ],
  },
  {
    id: 4,
    title: "Phase 4 — Client Features",
    emoji: "📱",
    color: "#8b5cf6",
    description: "Prices screen, waste calculator, and order creation",
    steps: [
      {
        title: "1. prices_repository.dart",
        description: "Fetch live material prices from Firestore.",
        code: `import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/price_model.dart';

class PricesRepository {
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  // Realtime stream of prices
  Stream<List<PriceModel>> watchPrices() {
    return _db.collection('prices').snapshots().map((snapshot) {
      return snapshot.docs
          .map((doc) => PriceModel.fromMap(doc.id, doc.data()))
          .toList();
    });
  }

  // One-time fetch
  Future<List<PriceModel>> getPrices() async {
    final snapshot = await _db.collection('prices').get();
    return snapshot.docs
        .map((doc) => PriceModel.fromMap(doc.id, doc.data()))
        .toList();
  }
}

// Seed Firestore with initial prices (run once)
// In Firestore Console → prices collection, add documents:
// { name: "Copper", nameAr: "نحاس", pricePerKg: 320, unit: "KG" }
// { name: "Aluminum", nameAr: "ألومنيوم", pricePerKg: 90, unit: "KG" }
// { name: "Iron", nameAr: "حديد", pricePerKg: 25, unit: "KG" }
// { name: "PET Plastic", nameAr: "بلاستيك", pricePerKg: 12, unit: "KG" }
// { name: "Cardboard", nameAr: "كرتون", pricePerKg: 8, unit: "KG" }
// { name: "Brass", nameAr: "نحاس أصفر", pricePerKg: 280, unit: "KG" }`,
        language: "dart",
      },
      {
        title: "2. client_home_screen.dart",
        description: "Home screen with live prices and main CTA button.",
        code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants/app_colors.dart';
import '../../models/price_model.dart';
import '../../repositories/prices_repository.dart';

final pricesProvider = StreamProvider<List<PriceModel>>((ref) {
  return PricesRepository().watchPrices();
});

class ClientHomeScreen extends ConsumerWidget {
  const ClientHomeScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final pricesAsync = ref.watch(pricesProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header
            Container(
              padding: const EdgeInsets.all(20),
              decoration: const BoxDecoration(
                color: AppColors.primary,
                borderRadius: BorderRadius.vertical(
                    bottom: Radius.circular(24)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Welcome! 👋',
                      style: TextStyle(color: Colors.white70, fontSize: 14)),
                  const Text('Today\'s Prices',
                      style: TextStyle(
                          color: Colors.white,
                          fontSize: 24,
                          fontWeight: FontWeight.bold)),
                ],
              ),
            ),

            // Prices List
            Expanded(
              child: pricesAsync.when(
                data: (prices) => ListView.builder(
                  padding: const EdgeInsets.all(16),
                  itemCount: prices.length,
                  itemBuilder: (context, i) {
                    final p = prices[i];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12)),
                      child: ListTile(
                        leading: const CircleAvatar(
                          backgroundColor: AppColors.primaryLight,
                          child: Icon(Icons.recycling, color: Colors.white),
                        ),
                        title: Text(p.name,
                            style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: Text(p.nameAr),
                        trailing: Text(
                          '\${p.pricePerKg.toStringAsFixed(0)} EGP/kg',
                          style: const TextStyle(
                              color: AppColors.primary,
                              fontWeight: FontWeight.bold,
                              fontSize: 16),
                        ),
                      ),
                    );
                  },
                ),
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (e, _) => Center(child: Text('Error: \$e')),
              ),
            ),

            // CTA Button
            Padding(
              padding: const EdgeInsets.all(20),
              child: SizedBox(
                width: double.infinity,
                height: 56,
                child: ElevatedButton.icon(
                  onPressed: () =>
                      Navigator.pushNamed(context, '/waste-calculator'),
                  icon: const Icon(Icons.recycling, color: Colors.white),
                  label: const Text('Sell Waste — Request Sareeh',
                      style: TextStyle(fontSize: 16, color: Colors.white)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}`,
        language: "dart",
      },
      {
        title: "3. orders_repository.dart",
        description: "Create orders, update status, and stream order data.",
        code: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:uuid/uuid.dart';
import '../models/order_model.dart';

class OrdersRepository {
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  // Create a new order
  Future<String> createOrder(OrderModel order) async {
    final id = const Uuid().v4();
    await _db.collection('orders').doc(id).set({
      ...order.toMap(),
      'id': id,
    });
    return id;
  }

  // Watch a specific order
  Stream<OrderModel?> watchOrder(String orderId) {
    return _db.collection('orders').doc(orderId).snapshots().map((doc) {
      if (!doc.exists) return null;
      return OrderModel.fromMap(doc.id, doc.data()!);
    });
  }

  // Watch all pending orders (for drivers)
  Stream<List<OrderModel>> watchPendingOrders() {
    return _db
        .collection('orders')
        .where('status', isEqualTo: 'pending')
        .snapshots()
        .map((snap) => snap.docs
            .map((d) => OrderModel.fromMap(d.id, d.data()))
            .toList());
  }

  // Watch client's orders
  Stream<List<OrderModel>> watchClientOrders(String clientId) {
    return _db
        .collection('orders')
        .where('clientId', isEqualTo: clientId)
        .orderBy('createdAt', descending: true)
        .snapshots()
        .map((snap) => snap.docs
            .map((d) => OrderModel.fromMap(d.id, d.data()))
            .toList());
  }

  // Driver accepts order (transaction to prevent duplicates)
  Future<bool> acceptOrder(String orderId, String driverId) async {
    bool accepted = false;
    await _db.runTransaction((tx) async {
      final ref = _db.collection('orders').doc(orderId);
      final snap = await tx.get(ref);
      if (snap.data()?['status'] == 'pending') {
        tx.update(ref, {
          'status': 'accepted',
          'driverId': driverId,
        });
        accepted = true;
      }
    });
    return accepted;
  }

  // Update order status
  Future<void> updateStatus(String orderId, String status) async {
    await _db.collection('orders').doc(orderId).update({'status': status});
  }

  // Update actual weights and calculate totals
  Future<void> updateActualItems({
    required String orderId,
    required List<MaterialItem> actualItems,
    required double totalAmount,
    required double commission,
    required double netAmount,
  }) async {
    await _db.collection('orders').doc(orderId).update({
      'actualItems': actualItems.map((e) => e.toMap()).toList(),
      'totalAmount': totalAmount,
      'commission': commission,
      'netAmount': netAmount,
      'status': 'weighing',
    });
  }

  // Complete order
  Future<void> completeOrder(String orderId) async {
    await _db.collection('orders').doc(orderId).update({
      'status': 'completed',
      'completedAt': FieldValue.serverTimestamp(),
    });
  }
}`,
        language: "dart",
      },
    ],
  },
  {
    id: 5,
    title: "Phase 5 — Driver Features",
    emoji: "🚛",
    color: "#ef4444",
    description: "Dashboard, order acceptance, weighing, and earnings",
    steps: [
      {
        title: "1. driver_dashboard_screen.dart",
        description: "Shows nearby pending orders in realtime.",
        code: `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/constants/app_colors.dart';
import '../../models/order_model.dart';
import '../../repositories/orders_repository.dart';

final pendingOrdersProvider = StreamProvider<List<OrderModel>>((ref) {
  return OrdersRepository().watchPendingOrders();
});

class DriverDashboardScreen extends ConsumerStatefulWidget {
  const DriverDashboardScreen({super.key});

  @override
  ConsumerState<DriverDashboardScreen> createState() =>
      _DriverDashboardScreenState();
}

class _DriverDashboardScreenState
    extends ConsumerState<DriverDashboardScreen> {
  bool _isOnline = false;

  @override
  Widget build(BuildContext context) {
    final ordersAsync = ref.watch(pendingOrdersProvider);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            // Header with toggle
            Container(
              padding: const EdgeInsets.all(20),
              color: AppColors.primary,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Dashboard',
                      style: TextStyle(
                          color: Colors.white,
                          fontSize: 22,
                          fontWeight: FontWeight.bold)),
                  Row(
                    children: [
                      Text(_isOnline ? 'Online' : 'Offline',
                          style: const TextStyle(color: Colors.white)),
                      const SizedBox(width: 8),
                      Switch(
                        value: _isOnline,
                        onChanged: (v) => setState(() => _isOnline = v),
                        activeColor: Colors.white,
                        activeTrackColor: AppColors.primaryLight,
                      ),
                    ],
                  ),
                ],
              ),
            ),

            // Orders
            Expanded(
              child: _isOnline
                  ? ordersAsync.when(
                      data: (orders) => orders.isEmpty
                          ? const Center(
                              child: Text('No nearby requests',
                                  style: TextStyle(color: AppColors.grey)))
                          : ListView.builder(
                              padding: const EdgeInsets.all(16),
                              itemCount: orders.length,
                              itemBuilder: (ctx, i) =>
                                  _OrderCard(order: orders[i]),
                            ),
                      loading: () =>
                          const Center(child: CircularProgressIndicator()),
                      error: (e, _) => Center(child: Text('Error: \$e')),
                    )
                  : const Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(Icons.toggle_off,
                              size: 64, color: AppColors.grey),
                          SizedBox(height: 12),
                          Text('Go online to see requests',
                              style: TextStyle(color: AppColors.grey)),
                        ],
                      ),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

class _OrderCard extends ConsumerWidget {
  final OrderModel order;
  const _OrderCard({required this.order});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final estimatedTotal = order.estimatedItems
        .fold(0.0, (sum, item) => sum + item.subtotal);
    final materials = order.estimatedItems.map((e) => e.material).join(', ');

    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(order.pickupAddress,
                    style: const TextStyle(fontWeight: FontWeight.bold)),
                Text('\${estimatedTotal.toStringAsFixed(0)} EGP',
                    style: const TextStyle(
                        color: AppColors.primary, fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 6),
            Text(materials,
                style: const TextStyle(color: AppColors.grey, fontSize: 13)),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () async {
                  // TODO: pass real driverId from auth
                  final success = await OrdersRepository()
                      .acceptOrder(order.id, 'DRIVER_UID_HERE');
                  if (success && context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Order accepted!')));
                  }
                },
                style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary),
                child: const Text('Accept Order',
                    style: TextStyle(color: Colors.white)),
              ),
            ),
          ],
        ),
      ),
    );
  }
}`,
        language: "dart",
      },
      {
        title: "2. Commission Calculation Logic",
        description: "How to calculate totals, commission, and net amount.",
        code: `// lib/core/utils/commission_calculator.dart

class CommissionCalculator {
  static const double defaultCommissionRate = 0.10; // 10%

  static Map<String, double> calculate({
    required List<Map<String, dynamic>> actualItems,
    double commissionRate = defaultCommissionRate,
  }) {
    // Sum up all subtotals
    double totalAmount = actualItems.fold(0.0, (sum, item) {
      final weight = (item['weight'] as num).toDouble();
      final pricePerKg = (item['pricePerKg'] as num).toDouble();
      return sum + (weight * pricePerKg);
    });

    final commission = totalAmount * commissionRate;
    final netAmount = totalAmount - commission;

    return {
      'totalAmount': totalAmount,
      'commission': commission,
      'netAmount': netAmount,
      'commissionRate': commissionRate,
    };
  }
}

// Usage Example:
// final result = CommissionCalculator.calculate(
//   actualItems: [
//     {'material': 'Copper', 'weight': 5.5, 'pricePerKg': 320},
//     {'material': 'Aluminum', 'weight': 3.0, 'pricePerKg': 90},
//   ],
// );
// result['totalAmount'] => 2030 EGP
// result['commission']  => 203 EGP
// result['netAmount']   => 1827 EGP`,
        language: "dart",
      },
    ],
  },
  {
    id: 6,
    title: "Phase 6 — Firestore Rules",
    emoji: "🔒",
    color: "#64748b",
    description: "Security rules to protect your database",
    steps: [
      {
        title: "firestore.rules",
        description: "Copy this into your Firebase Console → Firestore → Rules.",
        code: `rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Helper: check if user is authenticated
    function isAuth() {
      return request.auth != null;
    }

    // Helper: check if user owns the document
    function isOwner(uid) {
      return request.auth.uid == uid;
    }

    // ── USERS ──────────────────────────────────────
    match /users/{uid} {
      // Anyone authenticated can read any user profile
      allow read: if isAuth();
      // Users can only write their own profile
      allow write: if isAuth() && isOwner(uid);
    }

    // ── PRICES ─────────────────────────────────────
    match /prices/{materialId} {
      // Everyone can read prices
      allow read: if true;
      // Only admin can write (set via custom claims or hardcode admin UID)
      allow write: if isAuth() &&
        request.auth.token.admin == true;
    }

    // ── ORDERS ─────────────────────────────────────
    match /orders/{orderId} {
      // Client or assigned driver can read the order
      allow read: if isAuth() && (
        resource.data.clientId == request.auth.uid ||
        resource.data.driverId == request.auth.uid
      );

      // Only authenticated users can create orders
      allow create: if isAuth() &&
        request.resource.data.clientId == request.auth.uid;

      // Client or driver can update (status changes, etc.)
      allow update: if isAuth() && (
        resource.data.clientId == request.auth.uid ||
        resource.data.driverId == request.auth.uid
      );
    }

    // ── RATINGS ────────────────────────────────────
    match /ratings/{ratingId} {
      allow read: if isAuth();
      // Only the client of the order can create a rating
      allow create: if isAuth() &&
        request.resource.data.clientId == request.auth.uid;
    }

    // ── NOTIFICATIONS ──────────────────────────────
    match /notifications/{notifId} {
      // Users can only read their own notifications
      allow read: if isAuth() &&
        resource.data.userId == request.auth.uid;
      allow write: if false; // Only Cloud Functions write notifications
    }
  }
}`,
        language: "javascript",
      },
      {
        title: "Seed Firestore Initial Data",
        description: "Run this once via Firebase Console or a setup script to add material prices.",
        code: `// Run this in Firebase Console → Functions → Shell
// OR create a one-time Flutter screen to seed data

// In Firebase Console → Firestore Database:
// Create collection: "prices"
// Add these documents manually:

const seedData = [
  { id: "copper",    name: "Copper",     nameAr: "نحاس",       pricePerKg: 320 },
  { id: "aluminum",  name: "Aluminum",   nameAr: "ألومنيوم",   pricePerKg: 90  },
  { id: "iron",      name: "Iron",       nameAr: "حديد",       pricePerKg: 25  },
  { id: "plastic",   name: "PET Plastic",nameAr: "بلاستيك",    pricePerKg: 12  },
  { id: "cardboard", name: "Cardboard",  nameAr: "كرتون",      pricePerKg: 8   },
  { id: "brass",     name: "Brass",      nameAr: "نحاس أصفر",  pricePerKg: 280 },
  { id: "lead",      name: "Lead",       nameAr: "رصاص",       pricePerKg: 180 },
  { id: "electronics", name: "Electronics", nameAr: "إلكترونيات", pricePerKg: 50 },
];

// Each document should also have:
// updatedAt: serverTimestamp()
// unit: "KG"`,
        language: "javascript",
      },
    ],
  },
];

const languageColors = {
  dart: "#00B4AB",
  yaml: "#CB171E",
  javascript: "#F7DF1E",
  plaintext: "#6B7280",
};

export default function SareehGuide() {
  const [activePhase, setActivePhase] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [copied, setCopied] = useState(false);

  const phase = phases[activePhase];
  const step = phase.steps[activeStep];

  const handleCopy = () => {
    navigator.clipboard.writeText(step.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{
      fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
      background: "#0F1117",
      minHeight: "100vh",
      color: "#E2E8F0",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1a2e1a 0%, #0d1f0d 100%)",
        padding: "20px 24px",
        borderBottom: "1px solid #22c55e33",
        display: "flex",
        alignItems: "center",
        gap: 16,
      }}>
        <div style={{
          background: "#22c55e",
          borderRadius: 12,
          width: 44,
          height: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 22,
        }}>♻️</div>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#22c55e", letterSpacing: "-0.5px" }}>
            سريح — Sareeh
          </div>
          <div style={{ fontSize: 12, color: "#64748b" }}>
            Full Flutter + Firebase Build Guide · {phases.length} Phases
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {phases.map((p, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: "50%",
              background: i === activePhase ? p.color : "#334155",
              transition: "all 0.2s",
            }} />
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar — Phases */}
        <div style={{
          width: 220,
          background: "#0d1117",
          borderRight: "1px solid #1e293b",
          padding: "12px 0",
          overflowY: "auto",
          flexShrink: 0,
        }}>
          {phases.map((p, i) => (
            <button
              key={i}
              onClick={() => { setActivePhase(i); setActiveStep(0); }}
              style={{
                width: "100%",
                padding: "12px 16px",
                background: i === activePhase ? "#1e293b" : "transparent",
                border: "none",
                borderLeft: i === activePhase ? `3px solid ${p.color}` : "3px solid transparent",
                color: i === activePhase ? "#f1f5f9" : "#64748b",
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 12,
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 16 }}>{p.emoji}</span>
              <div>
                <div style={{ fontWeight: i === activePhase ? 600 : 400, lineHeight: 1.3 }}>
                  Phase {p.id}
                </div>
                <div style={{ fontSize: 10, color: i === activePhase ? p.color : "#475569", lineHeight: 1.3 }}>
                  {p.title.split("—")[1]?.trim()}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Main content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Phase header */}
          <div style={{
            padding: "16px 24px",
            borderBottom: "1px solid #1e293b",
            background: "#0d1117",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 20 }}>{phase.emoji}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: phase.color }}>
                {phase.title}
              </span>
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{phase.description}</div>

            {/* Step tabs */}
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              {phase.steps.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setActiveStep(i)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    border: `1px solid ${i === activeStep ? phase.color : "#1e293b"}`,
                    background: i === activeStep ? `${phase.color}22` : "transparent",
                    color: i === activeStep ? phase.color : "#64748b",
                    fontSize: 11,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {i + 1}. {s.title.replace(/^\d+\.\s+/, "").split(".dart")[0].split("(")[0].trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Code area */}
          <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
            <div style={{
              background: "#161b22",
              borderRadius: 12,
              border: "1px solid #21262d",
              overflow: "hidden",
            }}>
              {/* Code header */}
              <div style={{
                padding: "12px 16px",
                borderBottom: "1px solid #21262d",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#1c2128",
              }}>
                <div>
                  <div style={{ fontWeight: 600, color: "#e6edf3", fontSize: 14 }}>
                    {step.title}
                  </div>
                  <div style={{ fontSize: 11, color: "#8b949e", marginTop: 2 }}>
                    {step.description}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{
                    padding: "3px 8px",
                    borderRadius: 4,
                    background: `${languageColors[step.language] || "#6b7280"}22`,
                    color: languageColors[step.language] || "#6b7280",
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}>
                    {step.language}
                  </span>
                  <button
                    onClick={handleCopy}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 6,
                      border: "1px solid #30363d",
                      background: copied ? "#22c55e22" : "#21262d",
                      color: copied ? "#22c55e" : "#8b949e",
                      fontSize: 12,
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                  >
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>

              {/* Code */}
              <pre style={{
                margin: 0,
                padding: "20px",
                overflowX: "auto",
                fontSize: 12.5,
                lineHeight: 1.7,
                color: "#c9d1d9",
                fontFamily: "'JetBrains Mono', 'Fira Code', 'IBM Plex Mono', monospace",
                whiteSpace: "pre",
              }}>
                {step.code}
              </pre>
            </div>

            {/* Navigation */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 20,
            }}>
              <button
                onClick={() => {
                  if (activeStep > 0) setActiveStep(activeStep - 1);
                  else if (activePhase > 0) {
                    setActivePhase(activePhase - 1);
                    setActiveStep(phases[activePhase - 1].steps.length - 1);
                  }
                }}
                disabled={activePhase === 0 && activeStep === 0}
                style={{
                  padding: "10px 20px",
                  borderRadius: 8,
                  border: "1px solid #1e293b",
                  background: "transparent",
                  color: "#64748b",
                  cursor: "pointer",
                  fontSize: 13,
                  opacity: activePhase === 0 && activeStep === 0 ? 0.3 : 1,
                }}
              >
                ← Previous
              </button>

              <div style={{ fontSize: 12, color: "#475569", alignSelf: "center" }}>
                Phase {activePhase + 1}/{phases.length} · Step {activeStep + 1}/{phase.steps.length}
              </div>

              <button
                onClick={() => {
                  if (activeStep < phase.steps.length - 1) setActiveStep(activeStep + 1);
                  else if (activePhase < phases.length - 1) {
                    setActivePhase(activePhase + 1);
                    setActiveStep(0);
                  }
                }}
                disabled={activePhase === phases.length - 1 && activeStep === phase.steps.length - 1}
                style={{
                  padding: "10px 20px",
                  borderRadius: 8,
                  border: "none",
                  background: phase.color,
                  color: "#000",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 600,
                  opacity: activePhase === phases.length - 1 && activeStep === phase.steps.length - 1 ? 0.3 : 1,
                }}
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
