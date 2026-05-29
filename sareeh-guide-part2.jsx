import { useState } from "react";

const phases = [
  {
    id: 7,
    title: "Phase 7 — Router & Theme",
    emoji: "🗺️",
    color: "#06b6d4",
    description: "GoRouter navigation, app theme, and splash screen",
    steps: [
      {
        title: "app_theme.dart",
        description: "Full Material theme with Sareeh brand colors.",
        language: "dart",
        code: `// lib/core/constants/app_theme.dart
import 'package:flutter/material.dart';
import 'app_colors.dart';

class AppTheme {
  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppColors.primary,
        primary: AppColors.primary,
        secondary: AppColors.primaryLight,
        background: AppColors.background,
        surface: AppColors.white,
      ),
      scaffoldBackgroundColor: AppColors.background,
      appBarTheme: const AppBarTheme(
        backgroundColor: AppColors.primary,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: true,
        titleTextStyle: TextStyle(
          color: Colors.white,
          fontSize: 18,
          fontWeight: FontWeight.w600,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primary,
          foregroundColor: Colors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          minimumSize: const Size(double.infinity, 52),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: AppColors.white,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: Color(0xFFE5E7EB)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
          borderSide: const BorderSide(color: AppColors.primary, width: 2),
        ),
        hintStyle: const TextStyle(color: AppColors.grey),
      ),
      cardTheme: CardTheme(
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: Color(0xFFE5E7EB)),
        ),
        color: AppColors.white,
      ),
    );
  }
}`,
      },
      {
        title: "app_router.dart",
        description: "GoRouter setup with auth-based redirects.",
        language: "dart",
        code: `// lib/core/router/app_router.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../features/auth/screens/splash_screen.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/role_selection_screen.dart';
import '../../features/client/screens/client_home_screen.dart';
import '../../features/client/screens/waste_calculator_screen.dart';
import '../../features/client/screens/request_sareeh_screen.dart';
import '../../features/client/screens/tracking_screen.dart';
import '../../features/client/screens/receipt_screen.dart';
import '../../features/client/screens/order_history_screen.dart';
import '../../features/client/screens/rating_screen.dart';
import '../../features/driver/screens/driver_dashboard_screen.dart';
import '../../features/driver/screens/order_details_screen.dart';
import '../../features/driver/screens/weighing_screen.dart';
import '../../features/driver/screens/earnings_screen.dart';

final appRouterProvider = Provider<GoRouter>((ref) {
  return GoRouter(
    initialLocation: '/splash',
    redirect: (context, state) {
      final user = FirebaseAuth.instance.currentUser;
      final isAuth = user != null;
      final onAuthPage = state.matchedLocation == '/login' ||
          state.matchedLocation == '/splash' ||
          state.matchedLocation == '/role-selection';

      if (!isAuth && !onAuthPage) return '/login';
      return null;
    },
    routes: [
      GoRoute(path: '/splash',      builder: (_, __) => const SplashScreen()),
      GoRoute(path: '/login',       builder: (_, __) => const LoginScreen()),
      GoRoute(path: '/role-selection', builder: (_, __) => const RoleSelectionScreen()),

      // Client routes
      GoRoute(path: '/client',      builder: (_, __) => const ClientHomeScreen()),
      GoRoute(path: '/calculator',  builder: (_, __) => const WasteCalculatorScreen()),
      GoRoute(
        path: '/request-sareeh',
        builder: (_, state) {
          final items = state.extra as List<Map<String, dynamic>>? ?? [];
          return RequestSareehScreen(estimatedItems: items);
        },
      ),
      GoRoute(
        path: '/tracking/:orderId',
        builder: (_, state) => TrackingScreen(orderId: state.pathParameters['orderId']!),
      ),
      GoRoute(
        path: '/receipt/:orderId',
        builder: (_, state) => ReceiptScreen(orderId: state.pathParameters['orderId']!),
      ),
      GoRoute(path: '/history',     builder: (_, __) => const OrderHistoryScreen()),
      GoRoute(
        path: '/rate/:orderId',
        builder: (_, state) => RatingScreen(orderId: state.pathParameters['orderId']!),
      ),

      // Driver routes
      GoRoute(path: '/driver',      builder: (_, __) => const DriverDashboardScreen()),
      GoRoute(
        path: '/order-details/:orderId',
        builder: (_, state) => OrderDetailsScreen(orderId: state.pathParameters['orderId']!),
      ),
      GoRoute(
        path: '/weighing/:orderId',
        builder: (_, state) => WeighingScreen(orderId: state.pathParameters['orderId']!),
      ),
      GoRoute(path: '/earnings',    builder: (_, __) => const EarningsScreen()),
    ],
    errorBuilder: (_, __) => const Scaffold(
      body: Center(child: Text('Page not found')),
    ),
  );
});`,
      },
      {
        title: "splash_screen.dart",
        description: "Checks auth state and routes to correct home screen.",
        language: "dart",
        code: `// lib/features/auth/screens/splash_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../repositories/auth_repository.dart';

class SplashScreen extends ConsumerStatefulWidget {
  const SplashScreen({super.key});

  @override
  ConsumerState<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends ConsumerState<SplashScreen> {
  @override
  void initState() {
    super.initState();
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    await Future.delayed(const Duration(seconds: 2));
    if (!mounted) return;

    final repo = AuthRepository();
    final user = repo.currentUser;

    if (user == null) {
      context.go('/login');
      return;
    }

    final userData = await repo.getCurrentUser();
    if (!mounted) return;

    if (userData == null) {
      context.go('/role-selection');
    } else if (userData.role == 'driver') {
      context.go('/driver');
    } else {
      context.go('/client');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.primary,
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Container(
              width: 100,
              height: 100,
              decoration: BoxDecoration(
                color: Colors.white.withOpacity(0.15),
                borderRadius: BorderRadius.circular(28),
              ),
              child: const Icon(
                Icons.recycling_rounded,
                size: 56,
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 24),
            const Text(
              'سريح',
              style: TextStyle(
                color: Colors.white,
                fontSize: 48,
                fontWeight: FontWeight.bold,
                letterSpacing: 2,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Sell your waste, simply.',
              style: TextStyle(
                color: Colors.white.withOpacity(0.75),
                fontSize: 16,
              ),
            ),
            const SizedBox(height: 48),
            const CircularProgressIndicator(
              color: Colors.white,
              strokeWidth: 2,
            ),
          ],
        ),
      ),
    );
  }
}`,
      },
      {
        title: "role_selection_screen.dart",
        description: "User picks Client or Driver after OTP verification.",
        language: "dart",
        code: `// lib/features/auth/screens/role_selection_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../providers/auth_provider.dart';

class RoleSelectionScreen extends ConsumerStatefulWidget {
  const RoleSelectionScreen({super.key});

  @override
  ConsumerState<RoleSelectionScreen> createState() => _RoleSelectionScreenState();
}

class _RoleSelectionScreenState extends ConsumerState<RoleSelectionScreen> {
  String? _selectedRole;
  final _nameController = TextEditingController();
  bool _isLoading = false;

  Future<void> _confirm() async {
    if (_selectedRole == null || _nameController.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter your name and choose a role')),
      );
      return;
    }
    setState(() => _isLoading = true);
    final notifier = ref.read(authNotifierProvider.notifier);
    final repo = ref.read(authRepositoryProvider);
    final uid = repo.currentUser!.uid;
    final phone = repo.currentUser!.phoneNumber ?? '';

    await notifier.saveUser(
      uid: uid,
      phone: phone,
      name: _nameController.text.trim(),
      role: _selectedRole!,
    );
    if (mounted) {
      context.go(_selectedRole == 'driver' ? '/driver' : '/client');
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
              const SizedBox(height: 40),
              const Text('Welcome to Sareeh!',
                  style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold)),
              const SizedBox(height: 8),
              const Text('How will you use the app?',
                  style: TextStyle(color: AppColors.grey)),
              const SizedBox(height: 40),

              // Name field
              const Text('Your Name', style: TextStyle(fontWeight: FontWeight.w600)),
              const SizedBox(height: 8),
              TextField(
                controller: _nameController,
                decoration: const InputDecoration(hintText: 'Enter your full name'),
              ),
              const SizedBox(height: 32),

              // Role cards
              _RoleCard(
                role: 'client',
                icon: Icons.person_outline,
                title: 'Client',
                subtitle: 'I want to sell my recyclable waste',
                selected: _selectedRole == 'client',
                onTap: () => setState(() => _selectedRole = 'client'),
              ),
              const SizedBox(height: 16),
              _RoleCard(
                role: 'driver',
                icon: Icons.local_shipping_outlined,
                title: 'Sareeh Driver',
                subtitle: 'I want to collect waste and earn money',
                selected: _selectedRole == 'driver',
                onTap: () => setState(() => _selectedRole = 'driver'),
              ),
              const Spacer(),

              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton(
                  onPressed: _isLoading ? null : _confirm,
                  child: _isLoading
                      ? const CircularProgressIndicator(color: Colors.white)
                      : const Text('Continue'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _RoleCard extends StatelessWidget {
  final String role, title, subtitle;
  final IconData icon;
  final bool selected;
  final VoidCallback onTap;
  const _RoleCard({
    required this.role, required this.icon, required this.title,
    required this.subtitle, required this.selected, required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: AppColors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: selected ? AppColors.primary : const Color(0xFFE5E7EB),
            width: selected ? 2 : 1,
          ),
          boxShadow: selected
              ? [BoxShadow(color: AppColors.primary.withOpacity(0.15),
                  blurRadius: 12, offset: const Offset(0, 4))]
              : [],
        ),
        child: Row(
          children: [
            Container(
              width: 52, height: 52,
              decoration: BoxDecoration(
                color: selected
                    ? AppColors.primary
                    : AppColors.lightGrey,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(icon,
                  color: selected ? Colors.white : AppColors.grey, size: 26),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title,
                      style: TextStyle(
                        fontWeight: FontWeight.bold,
                        color: selected ? AppColors.primary : AppColors.dark,
                      )),
                  Text(subtitle,
                      style: const TextStyle(
                          color: AppColors.grey, fontSize: 13)),
                ],
              ),
            ),
            if (selected)
              const Icon(Icons.check_circle, color: AppColors.primary),
          ],
        ),
      ),
    );
  }
}`,
      },
    ],
  },
  {
    id: 8,
    title: "Phase 8 — Waste Calculator",
    emoji: "🧮",
    color: "#8b5cf6",
    description: "Material picker, weight input, live price calculation",
    steps: [
      {
        title: "waste_calculator_screen.dart",
        description: "Full calculator with material dropdown, weight input, and cart.",
        language: "dart",
        code: `// lib/features/client/screens/waste_calculator_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/price_model.dart';
import '../../../repositories/prices_repository.dart';

final pricesStreamProvider = StreamProvider<List<PriceModel>>((ref) {
  return PricesRepository().watchPrices();
});

class WasteCalculatorScreen extends ConsumerStatefulWidget {
  const WasteCalculatorScreen({super.key});

  @override
  ConsumerState<WasteCalculatorScreen> createState() =>
      _WasteCalculatorScreenState();
}

class _WasteCalculatorScreenState
    extends ConsumerState<WasteCalculatorScreen> {
  PriceModel? _selectedMaterial;
  final _weightController = TextEditingController();
  final List<Map<String, dynamic>> _cartItems = [];

  double get _totalEstimate =>
      _cartItems.fold(0.0, (sum, item) => sum + (item['subtotal'] as double));

  void _addItem(List<PriceModel> prices) {
    if (_selectedMaterial == null) {
      _showSnack('Please select a material');
      return;
    }
    final weight = double.tryParse(_weightController.text);
    if (weight == null || weight <= 0) {
      _showSnack('Enter a valid weight');
      return;
    }
    setState(() {
      _cartItems.add({
        'material': _selectedMaterial!.name,
        'materialAr': _selectedMaterial!.nameAr,
        'weight': weight,
        'pricePerKg': _selectedMaterial!.pricePerKg,
        'subtotal': weight * _selectedMaterial!.pricePerKg,
      });
      _selectedMaterial = null;
      _weightController.clear();
    });
  }

  void _removeItem(int index) {
    setState(() => _cartItems.removeAt(index));
  }

  void _showSnack(String msg) {
    ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(msg)));
  }

  @override
  void dispose() {
    _weightController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final pricesAsync = ref.watch(pricesStreamProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Waste Calculator')),
      body: pricesAsync.when(
        data: (prices) => Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Material Picker
                    _SectionTitle('Select Material'),
                    const SizedBox(height: 8),
                    DropdownButtonFormField<PriceModel>(
                      value: _selectedMaterial,
                      hint: const Text('Choose material...'),
                      decoration: InputDecoration(
                        border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(12)),
                        filled: true,
                        fillColor: AppColors.white,
                      ),
                      items: prices.map((p) => DropdownMenuItem(
                        value: p,
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('\${p.name} / \${p.nameAr}'),
                            Text(
                              '\${p.pricePerKg.toStringAsFixed(0)} EGP/kg',
                              style: const TextStyle(
                                  color: AppColors.primary,
                                  fontWeight: FontWeight.bold,
                                  fontSize: 13),
                            ),
                          ],
                        ),
                      )).toList(),
                      onChanged: (v) => setState(() => _selectedMaterial = v),
                    ),

                    // Price badge
                    if (_selectedMaterial != null) ...[
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 14, vertical: 10),
                        decoration: BoxDecoration(
                          color: AppColors.primaryLight.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(
                              color: AppColors.primaryLight.withOpacity(0.4)),
                        ),
                        child: Row(
                          children: [
                            const Icon(Icons.sell_outlined,
                                color: AppColors.primary, size: 18),
                            const SizedBox(width: 8),
                            Text(
                              '\${_selectedMaterial!.name}: \${_selectedMaterial!.pricePerKg.toStringAsFixed(0)} EGP per kg',
                              style: const TextStyle(
                                  color: AppColors.primary,
                                  fontWeight: FontWeight.w600),
                            ),
                          ],
                        ),
                      ),
                    ],

                    const SizedBox(height: 20),

                    // Weight Input
                    _SectionTitle('Estimated Weight (kg)'),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _weightController,
                            keyboardType: const TextInputType.numberWithOptions(
                                decimal: true),
                            decoration: InputDecoration(
                              hintText: 'e.g. 5.5',
                              suffixText: 'kg',
                              border: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(12)),
                              filled: true,
                              fillColor: AppColors.white,
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        ElevatedButton(
                          onPressed: () => _addItem(prices),
                          style: ElevatedButton.styleFrom(
                            minimumSize: const Size(56, 52),
                            shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(12)),
                          ),
                          child: const Icon(Icons.add, color: Colors.white),
                        ),
                      ],
                    ),

                    const SizedBox(height: 28),

                    // Cart
                    if (_cartItems.isNotEmpty) ...[
                      _SectionTitle('Your Items'),
                      const SizedBox(height: 8),
                      ..._cartItems.asMap().entries.map((e) =>
                          _CartItemRow(
                            item: e.value,
                            onDelete: () => _removeItem(e.key),
                          )),

                      const Divider(height: 24),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Total Estimate',
                              style: TextStyle(
                                  fontWeight: FontWeight.bold, fontSize: 16)),
                          Text(
                            '\${_totalEstimate.toStringAsFixed(0)} EGP',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 20,
                                color: AppColors.primary),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        '* Final amount depends on actual weighed quantity',
                        style: TextStyle(color: AppColors.grey, fontSize: 12),
                      ),
                    ],
                  ],
                ),
              ),
            ),

            // CTA
            if (_cartItems.isNotEmpty)
              Padding(
                padding: const EdgeInsets.all(16),
                child: ElevatedButton.icon(
                  onPressed: () =>
                      context.push('/request-sareeh', extra: _cartItems),
                  icon: const Icon(Icons.local_shipping_outlined,
                      color: Colors.white),
                  label: const Text('Request Sareeh'),
                ),
              ),
          ],
        ),
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: \$e')),
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final String text;
  const _SectionTitle(this.text);
  @override
  Widget build(BuildContext context) => Text(text,
      style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 15));
}

class _CartItemRow extends StatelessWidget {
  final Map<String, dynamic> item;
  final VoidCallback onDelete;
  const _CartItemRow({required this.item, required this.onDelete});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFFE5E7EB)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('\${item['material']} — \${item['materialAr']}',
                    style: const TextStyle(fontWeight: FontWeight.w600)),
                Text(
                  '\${item['weight']} kg × \${(item['pricePerKg'] as double).toStringAsFixed(0)} EGP/kg',
                  style: const TextStyle(color: AppColors.grey, fontSize: 13),
                ),
              ],
            ),
          ),
          Text(
            '\${(item['subtotal'] as double).toStringAsFixed(0)} EGP',
            style: const TextStyle(
                fontWeight: FontWeight.bold,
                color: AppColors.primary,
                fontSize: 15),
          ),
          const SizedBox(width: 10),
          GestureDetector(
            onTap: onDelete,
            child: const Icon(Icons.delete_outline,
                color: AppColors.error, size: 20),
          ),
        ],
      ),
    );
  }
}`,
      },
      {
        title: "request_sareeh_screen.dart",
        description: "Google Maps location picker + schedule + notes + submit order.",
        language: "dart",
        code: `// lib/features/client/screens/request_sareeh_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:geolocator/geolocator.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';
import '../../../repositories/orders_repository.dart';

class RequestSareehScreen extends ConsumerStatefulWidget {
  final List<Map<String, dynamic>> estimatedItems;
  const RequestSareehScreen({super.key, required this.estimatedItems});

  @override
  ConsumerState<RequestSareehScreen> createState() =>
      _RequestSareehScreenState();
}

class _RequestSareehScreenState
    extends ConsumerState<RequestSareehScreen> {
  GoogleMapController? _mapController;
  LatLng? _selectedLocation;
  String _address = 'Tap on map to select location';
  final _notesController = TextEditingController();
  bool _scheduleForLater = false;
  DateTime? _scheduledTime;
  bool _isLoading = false;

  @override
  void initState() {
    super.initState();
    _getCurrentLocation();
  }

  Future<void> _getCurrentLocation() async {
    final permission = await Geolocator.requestPermission();
    if (permission == LocationPermission.denied) return;
    final pos = await Geolocator.getCurrentPosition();
    setState(() {
      _selectedLocation = LatLng(pos.latitude, pos.longitude);
      _address = 'Current location selected';
    });
    _mapController?.animateCamera(
      CameraUpdate.newLatLngZoom(_selectedLocation!, 15),
    );
  }

  Future<void> _submitOrder() async {
    if (_selectedLocation == null) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(content: Text('Select a location')));
      return;
    }
    setState(() => _isLoading = true);

    final uid = FirebaseAuth.instance.currentUser!.uid;
    final items = widget.estimatedItems
        .map((i) => MaterialItem(
              material: i['material'],
              weight: (i['weight'] as num).toDouble(),
              pricePerKg: (i['pricePerKg'] as num).toDouble(),
              subtotal: (i['subtotal'] as num).toDouble(),
            ))
        .toList();

    final order = OrderModel(
      id: '',
      clientId: uid,
      status: 'pending',
      pickupLocation: GeoPoint(
        _selectedLocation!.latitude,
        _selectedLocation!.longitude,
      ),
      pickupAddress: _address,
      estimatedItems: items,
      createdAt: DateTime.now(),
      notes: _notesController.text.trim(),
      scheduledTime: _scheduledTime,
    );

    final orderId = await OrdersRepository().createOrder(order);
    if (mounted) {
      context.go('/tracking/\$orderId');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Set Pickup Location')),
      body: Column(
        children: [
          // Map
          SizedBox(
            height: 280,
            child: GoogleMap(
              initialCameraPosition: CameraPosition(
                target: _selectedLocation ?? const LatLng(30.0444, 31.2357),
                zoom: 13,
              ),
              onMapCreated: (ctrl) => _mapController = ctrl,
              onTap: (pos) {
                setState(() {
                  _selectedLocation = pos;
                  _address =
                      'Lat: \${pos.latitude.toStringAsFixed(4)}, Lng: \${pos.longitude.toStringAsFixed(4)}';
                });
              },
              markers: _selectedLocation != null
                  ? {
                      Marker(
                        markerId: const MarkerId('pickup'),
                        position: _selectedLocation!,
                        icon: BitmapDescriptor.defaultMarkerWithHue(
                            BitmapDescriptor.hueGreen),
                      )
                    }
                  : {},
              myLocationEnabled: true,
              myLocationButtonEnabled: true,
            ),
          ),

          // Form
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Location display
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.primaryLight.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                          color: AppColors.primaryLight.withOpacity(0.4)),
                    ),
                    child: Row(
                      children: [
                        const Icon(Icons.location_on,
                            color: AppColors.primary),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(_address,
                              style: const TextStyle(
                                  color: AppColors.dark)),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Notes
                  const Text('Notes (optional)',
                      style: TextStyle(fontWeight: FontWeight.w600)),
                  const SizedBox(height: 8),
                  TextField(
                    controller: _notesController,
                    maxLines: 3,
                    decoration: InputDecoration(
                      hintText: 'Building number, floor, special instructions...',
                      border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12)),
                      filled: true,
                      fillColor: AppColors.white,
                    ),
                  ),
                  const SizedBox(height: 20),

                  // Schedule toggle
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text('Schedule for later',
                          style: TextStyle(fontWeight: FontWeight.w600)),
                      Switch(
                        value: _scheduleForLater,
                        onChanged: (v) {
                          setState(() => _scheduleForLater = v);
                          if (v) _pickDateTime();
                        },
                        activeColor: AppColors.primary,
                      ),
                    ],
                  ),
                  if (_scheduledTime != null)
                    Text(
                      'Scheduled: \${_scheduledTime.toString().substring(0, 16)}',
                      style: const TextStyle(color: AppColors.primary),
                    ),

                  // Order summary
                  const SizedBox(height: 24),
                  const Text('Order Summary',
                      style: TextStyle(
                          fontWeight: FontWeight.bold, fontSize: 16)),
                  const SizedBox(height: 8),
                  ...widget.estimatedItems.map((item) => Padding(
                    padding: const EdgeInsets.only(bottom: 4),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('\${item['material']} — \${item['weight']}kg'),
                        Text(
                          '\${(item['subtotal'] as double).toStringAsFixed(0)} EGP',
                          style: const TextStyle(
                              color: AppColors.primary,
                              fontWeight: FontWeight.w600),
                        ),
                      ],
                    ),
                  )),
                ],
              ),
            ),
          ),

          // Submit
          Padding(
            padding: const EdgeInsets.all(16),
            child: ElevatedButton(
              onPressed: _isLoading ? null : _submitOrder,
              child: _isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text('Request Sareeh Now'),
            ),
          ),
        ],
      ),
    );
  }

  Future<void> _pickDateTime() async {
    final date = await showDatePicker(
      context: context,
      initialDate: DateTime.now().add(const Duration(hours: 1)),
      firstDate: DateTime.now(),
      lastDate: DateTime.now().add(const Duration(days: 7)),
    );
    if (date == null || !mounted) return;
    final time = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.now(),
    );
    if (time == null) return;
    setState(() {
      _scheduledTime = DateTime(
          date.year, date.month, date.day, time.hour, time.minute);
    });
  }
}`,
      },
    ],
  },
  {
    id: 9,
    title: "Phase 9 — Tracking & Receipt",
    emoji: "📍",
    color: "#22c55e",
    description: "Live driver tracking on map + receipt calculation screen",
    steps: [
      {
        title: "tracking_screen.dart",
        description: "Real-time driver location on Google Maps with status timeline.",
        language: "dart",
        code: `// lib/features/client/screens/tracking_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';
import '../../../repositories/orders_repository.dart';

final orderStreamProvider =
    StreamProvider.family<OrderModel?, String>((ref, orderId) {
  return OrdersRepository().watchOrder(orderId);
});

class TrackingScreen extends ConsumerWidget {
  final String orderId;
  const TrackingScreen({super.key, required this.orderId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final orderAsync = ref.watch(orderStreamProvider(orderId));

    return Scaffold(
      appBar: AppBar(title: const Text('Track Your Sareeh')),
      body: orderAsync.when(
        data: (order) {
          if (order == null) {
            return const Center(child: Text('Order not found'));
          }

          // Navigate to receipt when weighing is done
          if (order.status == 'receipt_generated' ||
              order.status == 'completed') {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              context.go('/receipt/\$orderId');
            });
          }

          final pickupLatLng = LatLng(
            order.pickupLocation.latitude,
            order.pickupLocation.longitude,
          );

          return Column(
            children: [
              // Map
              SizedBox(
                height: 300,
                child: GoogleMap(
                  initialCameraPosition: CameraPosition(
                    target: pickupLatLng,
                    zoom: 14,
                  ),
                  markers: {
                    Marker(
                      markerId: const MarkerId('pickup'),
                      position: pickupLatLng,
                      icon: BitmapDescriptor.defaultMarkerWithHue(
                          BitmapDescriptor.hueGreen),
                      infoWindow: const InfoWindow(title: 'Pickup Location'),
                    ),
                  },
                ),
              ),

              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Status Banner
                      _StatusBanner(status: order.status),
                      const SizedBox(height: 20),

                      // Status Timeline
                      const Text('Order Progress',
                          style: TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 16)),
                      const SizedBox(height: 12),
                      _StatusTimeline(currentStatus: order.status),
                    ],
                  ),
                ),
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: \$e')),
      ),
    );
  }
}

class _StatusBanner extends StatelessWidget {
  final String status;
  const _StatusBanner({required this.status});

  static const _messages = {
    'pending': ('🔍 Finding a Sareeh driver...', AppColors.warning),
    'accepted': ('✅ Driver accepted your request!', AppColors.success),
    'on_the_way': ('🚛 Driver is on the way', AppColors.primary),
    'arrived': ('📍 Driver has arrived', AppColors.primary),
    'weighing': ('⚖️ Weighing your items...', AppColors.primaryDark),
    'completed': ('🎉 Order completed!', AppColors.success),
  };

  @override
  Widget build(BuildContext context) {
    final info = _messages[status] ??
        ('Processing...', AppColors.grey as Color);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: (info.$2 as Color).withOpacity(0.12),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: (info.$2 as Color).withOpacity(0.4)),
      ),
      child: Text(
        info.$1 as String,
        style: TextStyle(
          color: info.$2 as Color,
          fontWeight: FontWeight.bold,
          fontSize: 15,
        ),
        textAlign: TextAlign.center,
      ),
    );
  }
}

class _StatusTimeline extends StatelessWidget {
  final String currentStatus;
  const _StatusTimeline({required this.currentStatus});

  static const _steps = [
    ('pending', 'Request Sent', Icons.send_outlined),
    ('accepted', 'Driver Accepted', Icons.check_circle_outline),
    ('on_the_way', 'Driver On the Way', Icons.directions_car_outlined),
    ('arrived', 'Driver Arrived', Icons.location_on_outlined),
    ('weighing', 'Weighing Items', Icons.scale_outlined),
    ('completed', 'Completed', Icons.done_all),
  ];

  static const _order = [
    'pending', 'accepted', 'on_the_way', 'arrived', 'weighing', 'completed'
  ];

  @override
  Widget build(BuildContext context) {
    final currentIdx = _order.indexOf(currentStatus);
    return Column(
      children: _steps.asMap().entries.map((e) {
        final idx = e.key;
        final step = e.value;
        final isDone = idx <= currentIdx;
        final isActive = idx == currentIdx;
        return Row(
          children: [
            Column(
              children: [
                AnimatedContainer(
                  duration: const Duration(milliseconds: 300),
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isDone ? AppColors.primary : AppColors.lightGrey,
                    border: isActive
                        ? Border.all(color: AppColors.primary, width: 3)
                        : null,
                  ),
                  child: Icon(step.$3,
                      size: 18,
                      color: isDone ? Colors.white : AppColors.grey),
                ),
                if (idx < _steps.length - 1)
                  Container(
                    width: 2,
                    height: 30,
                    color: idx < currentIdx
                        ? AppColors.primary
                        : AppColors.lightGrey,
                  ),
              ],
            ),
            const SizedBox(width: 16),
            Padding(
              padding: const EdgeInsets.only(bottom: 30),
              child: Text(
                step.$2,
                style: TextStyle(
                  fontWeight:
                      isActive ? FontWeight.bold : FontWeight.normal,
                  color: isDone ? AppColors.dark : AppColors.grey,
                  fontSize: 14,
                ),
              ),
            ),
          ],
        );
      }).toList(),
    );
  }
}`,
      },
      {
        title: "receipt_screen.dart",
        description: "Shows the final receipt with actual weights, totals, and commission.",
        language: "dart",
        code: `// lib/features/client/screens/receipt_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';
import '../../../repositories/orders_repository.dart';

class ReceiptScreen extends ConsumerWidget {
  final String orderId;
  const ReceiptScreen({super.key, required this.orderId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final orderAsync = ref.watch(orderStreamProvider(orderId));

    return Scaffold(
      appBar: AppBar(title: const Text('Receipt')),
      body: orderAsync.when(
        data: (order) {
          if (order == null) return const Center(child: Text('Order not found'));
          final items = order.actualItems.isNotEmpty
              ? order.actualItems
              : order.estimatedItems;
          return Column(
            children: [
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    children: [
                      // Header card
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: AppColors.primary,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          children: [
                            const Icon(Icons.receipt_long,
                                color: Colors.white, size: 40),
                            const SizedBox(height: 8),
                            const Text('Transaction Receipt',
                                style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold)),
                            Text(order.id.substring(0, 8).toUpperCase(),
                                style: TextStyle(
                                    color: Colors.white.withOpacity(0.7),
                                    fontSize: 13)),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),

                      // Items Table
                      const _TableHeader(),
                      ...items.map((item) => _TableRow(item: item)),
                      const Divider(height: 24, thickness: 1),

                      // Totals
                      _TotalRow('Gross Total',
                          '\${order.totalAmount.toStringAsFixed(0)} EGP'),
                      _TotalRow(
                          'Platform Commission (10%)',
                          '- \${order.commission.toStringAsFixed(0)} EGP',
                          color: AppColors.error),
                      const Divider(height: 16),
                      _TotalRow(
                          'You Receive',
                          '\${order.netAmount.toStringAsFixed(0)} EGP',
                          isBig: true),

                      const SizedBox(height: 24),
                      // Payment method badge
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 10),
                        decoration: BoxDecoration(
                          color: AppColors.lightGrey,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.payments_outlined,
                                color: AppColors.grey, size: 18),
                            const SizedBox(width: 8),
                            Text('Payment: \${order.paymentMethod.toUpperCase()}',
                                style: const TextStyle(
                                    color: AppColors.grey,
                                    fontWeight: FontWeight.w600)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),

              // Confirm button
              if (order.status != 'completed')
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: ElevatedButton.icon(
                    onPressed: () async {
                      await OrdersRepository().completeOrder(orderId);
                      if (context.mounted) {
                        context.go('/rate/\$orderId');
                      }
                    },
                    icon: const Icon(Icons.check, color: Colors.white),
                    label: const Text('Confirm & Receive Payment'),
                  ),
                )
              else
                Padding(
                  padding: const EdgeInsets.all(16),
                  child: OutlinedButton(
                    onPressed: () => context.go('/history'),
                    child: const Text('View Order History'),
                  ),
                ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: \$e')),
      ),
    );
  }
}

class _TableHeader extends StatelessWidget {
  const _TableHeader();
  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: AppColors.lightGrey,
        borderRadius: BorderRadius.circular(8),
      ),
      child: const Row(
        children: [
          Expanded(child: Text('Material', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13))),
          Text('Weight', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
          SizedBox(width: 12),
          Text('Rate', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
          SizedBox(width: 12),
          Text('Total', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
        ],
      ),
    );
  }
}

class _TableRow extends StatelessWidget {
  final MaterialItem item;
  const _TableRow({required this.item});
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 12),
      child: Row(
        children: [
          Expanded(child: Text(item.material, style: const TextStyle(fontSize: 13))),
          Text('\${item.weight}kg', style: const TextStyle(fontSize: 13)),
          const SizedBox(width: 12),
          Text('\${item.pricePerKg.toStringAsFixed(0)}', style: const TextStyle(fontSize: 13)),
          const SizedBox(width: 12),
          Text('\${item.subtotal.toStringAsFixed(0)}',
              style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
        ],
      ),
    );
  }
}

class _TotalRow extends StatelessWidget {
  final String label, value;
  final Color? color;
  final bool isBig;
  const _TotalRow(this.label, this.value, {this.color, this.isBig = false});
  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label,
              style: TextStyle(
                  fontWeight: isBig ? FontWeight.bold : FontWeight.normal,
                  fontSize: isBig ? 16 : 14,
                  color: color ?? AppColors.dark)),
          Text(value,
              style: TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: isBig ? 20 : 14,
                  color: color ?? (isBig ? AppColors.primary : AppColors.dark))),
        ],
      ),
    );
  }
}`,
      },
      {
        title: "rating_screen.dart",
        description: "Star rating + comment after order completion.",
        language: "dart",
        code: `// lib/features/client/screens/rating_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../../core/constants/app_colors.dart';

class RatingScreen extends ConsumerStatefulWidget {
  final String orderId;
  const RatingScreen({super.key, required this.orderId});

  @override
  ConsumerState<RatingScreen> createState() => _RatingScreenState();
}

class _RatingScreenState extends ConsumerState<RatingScreen> {
  int _rating = 5;
  final _commentController = TextEditingController();
  bool _isLoading = false;

  Future<void> _submitRating() async {
    setState(() => _isLoading = true);
    final uid = FirebaseAuth.instance.currentUser!.uid;

    // Get the order to find driverId
    final orderDoc = await FirebaseFirestore.instance
        .collection('orders')
        .doc(widget.orderId)
        .get();
    final driverId = orderDoc.data()?['driverId'] ?? '';

    // Save rating
    await FirebaseFirestore.instance
        .collection('ratings')
        .add({
      'orderId': widget.orderId,
      'clientId': uid,
      'driverId': driverId,
      'rating': _rating,
      'comment': _commentController.text.trim(),
      'createdAt': FieldValue.serverTimestamp(),
    });

    // Update driver's average rating
    if (driverId.isNotEmpty) {
      final ratingsSnap = await FirebaseFirestore.instance
          .collection('ratings')
          .where('driverId', isEqualTo: driverId)
          .get();
      final ratings = ratingsSnap.docs
          .map((d) => (d.data()['rating'] as num).toDouble())
          .toList();
      final avg = ratings.reduce((a, b) => a + b) / ratings.length;

      await FirebaseFirestore.instance
          .collection('users')
          .doc(driverId)
          .update({'rating': avg});
    }

    if (mounted) context.go('/client');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Rate Your Driver')),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            const SizedBox(height: 24),
            const Text('How was your experience?',
                style: TextStyle(
                    fontSize: 22, fontWeight: FontWeight.bold),
                textAlign: TextAlign.center),
            const SizedBox(height: 8),
            const Text('Your feedback helps improve the service',
                style: TextStyle(color: AppColors.grey),
                textAlign: TextAlign.center),
            const SizedBox(height: 40),

            // Stars
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: List.generate(5, (i) {
                return GestureDetector(
                  onTap: () => setState(() => _rating = i + 1),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    child: Icon(
                      i < _rating ? Icons.star_rounded : Icons.star_outline_rounded,
                      size: 48,
                      color: i < _rating
                          ? const Color(0xFFFBBF24)
                          : AppColors.lightGrey,
                    ),
                  ),
                );
              }),
            ),
            const SizedBox(height: 12),
            Text(
              ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][_rating],
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: _rating >= 4
                    ? AppColors.primary
                    : _rating >= 3
                        ? AppColors.warning
                        : AppColors.error,
              ),
            ),
            const SizedBox(height: 32),

            // Comment
            TextField(
              controller: _commentController,
              maxLines: 4,
              decoration: InputDecoration(
                hintText: 'Leave a comment (optional)...',
                border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12)),
                filled: true,
                fillColor: AppColors.white,
              ),
            ),
            const Spacer(),

            ElevatedButton(
              onPressed: _isLoading ? null : _submitRating,
              child: _isLoading
                  ? const CircularProgressIndicator(color: Colors.white)
                  : const Text('Submit Rating'),
            ),
            const SizedBox(height: 12),
            TextButton(
              onPressed: () => context.go('/client'),
              child: const Text('Skip', style: TextStyle(color: AppColors.grey)),
            ),
          ],
        ),
      ),
    );
  }
}`,
      },
    ],
  },
  {
    id: 10,
    title: "Phase 10 — Driver Screens",
    emoji: "🚛",
    color: "#f97316",
    description: "Order details, weighing mode, and earnings dashboard",
    steps: [
      {
        title: "weighing_screen.dart",
        description: "Driver enters actual weights — system recalculates totals.",
        language: "dart",
        code: `// lib/features/driver/screens/weighing_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';
import '../../../repositories/orders_repository.dart';
import '../../../core/utils/commission_calculator.dart';

class WeighingScreen extends ConsumerStatefulWidget {
  final String orderId;
  const WeighingScreen({super.key, required this.orderId});

  @override
  ConsumerState<WeighingScreen> createState() => _WeighingScreenState();
}

class _WeighingScreenState extends ConsumerState<WeighingScreen> {
  List<Map<String, dynamic>> _items = [];
  bool _isLoading = false;
  bool _initialized = false;

  double get _totalAmount =>
      _items.fold(0.0, (sum, i) => sum + (i['subtotal'] as double));
  double get _commission => _totalAmount * 0.10;
  double get _netAmount => _totalAmount - _commission;

  void _initFromOrder(OrderModel order) {
    if (_initialized) return;
    _items = order.estimatedItems
        .map((item) => {
              'material': item.material,
              'weight': item.weight,
              'pricePerKg': item.pricePerKg,
              'subtotal': item.subtotal,
              'controller':
                  TextEditingController(text: item.weight.toString()),
            })
        .toList();
    _initialized = true;
  }

  void _updateWeight(int index, String value) {
    final weight = double.tryParse(value) ?? 0;
    setState(() {
      _items[index]['weight'] = weight;
      _items[index]['subtotal'] =
          weight * (_items[index]['pricePerKg'] as double);
    });
  }

  Future<void> _generateReceipt() async {
    setState(() => _isLoading = true);
    final actualItems = _items
        .map((i) => MaterialItem(
              material: i['material'],
              weight: (i['weight'] as num).toDouble(),
              pricePerKg: (i['pricePerKg'] as num).toDouble(),
              subtotal: (i['subtotal'] as num).toDouble(),
            ))
        .toList();

    await OrdersRepository().updateActualItems(
      orderId: widget.orderId,
      actualItems: actualItems,
      totalAmount: _totalAmount,
      commission: _commission,
      netAmount: _netAmount,
    );

    // Update status to receipt_generated
    await OrdersRepository()
        .updateStatus(widget.orderId, 'receipt_generated');

    if (mounted) context.go('/receipt/\${widget.orderId}');
  }

  @override
  Widget build(BuildContext context) {
    final orderAsync = ref.watch(orderStreamProvider(widget.orderId));

    return Scaffold(
      appBar: AppBar(title: const Text('Weigh Items')),
      body: orderAsync.when(
        data: (order) {
          if (order == null) return const Center(child: Text('Not found'));
          _initFromOrder(order);

          return Column(
            children: [
              // Info banner
              Container(
                width: double.infinity,
                margin: const EdgeInsets.all(16),
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: AppColors.warning.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(
                      color: AppColors.warning.withOpacity(0.4)),
                ),
                child: const Text(
                  '⚖️ Enter the actual weight for each material after weighing.',
                  style: TextStyle(color: AppColors.dark, fontSize: 13),
                ),
              ),

              Expanded(
                child: ListView.builder(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  itemCount: _items.length,
                  itemBuilder: (_, i) {
                    final item = _items[i];
                    return Card(
                      margin: const EdgeInsets.only(bottom: 12),
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment:
                                  MainAxisAlignment.spaceBetween,
                              children: [
                                Text(item['material'],
                                    style: const TextStyle(
                                        fontWeight: FontWeight.bold,
                                        fontSize: 16)),
                                Text(
                                  '\${(item['pricePerKg'] as double).toStringAsFixed(0)} EGP/kg',
                                  style: const TextStyle(
                                      color: AppColors.primary,
                                      fontWeight: FontWeight.w600),
                                ),
                              ],
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Estimated: \${order.estimatedItems[i].weight} kg',
                              style: const TextStyle(
                                  color: AppColors.grey, fontSize: 12),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                const Text('Actual weight: ',
                                    style: TextStyle(
                                        fontWeight: FontWeight.w600)),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: TextField(
                                    controller: item['controller'],
                                    keyboardType:
                                        const TextInputType.numberWithOptions(
                                            decimal: true),
                                    onChanged: (v) => _updateWeight(i, v),
                                    decoration: InputDecoration(
                                      suffixText: 'kg',
                                      isDense: true,
                                      contentPadding:
                                          const EdgeInsets.symmetric(
                                              horizontal: 12, vertical: 10),
                                      border: OutlineInputBorder(
                                          borderRadius:
                                              BorderRadius.circular(8)),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Text(
                                  '\${(item['subtotal'] as double).toStringAsFixed(0)} EGP',
                                  style: const TextStyle(
                                      fontWeight: FontWeight.bold,
                                      color: AppColors.primary),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),

              // Summary
              Container(
                padding: const EdgeInsets.all(16),
                decoration: const BoxDecoration(
                  color: AppColors.white,
                  border: Border(
                      top: BorderSide(color: Color(0xFFE5E7EB))),
                ),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Total'),
                        Text('\${_totalAmount.toStringAsFixed(0)} EGP',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold)),
                      ],
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Commission (10%)'),
                        Text('- \${_commission.toStringAsFixed(0)} EGP',
                            style:
                                const TextStyle(color: AppColors.error)),
                      ],
                    ),
                    const Divider(),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Client Receives',
                            style: TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 16)),
                        Text('\${_netAmount.toStringAsFixed(0)} EGP',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 20,
                                color: AppColors.primary)),
                      ],
                    ),
                    const SizedBox(height: 12),
                    ElevatedButton(
                      onPressed: _isLoading ? null : _generateReceipt,
                      child: _isLoading
                          ? const CircularProgressIndicator(
                              color: Colors.white)
                          : const Text('Generate Receipt'),
                    ),
                  ],
                ),
              ),
            ],
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: \$e')),
      ),
    );
  }
}`,
      },
      {
        title: "earnings_screen.dart",
        description: "Driver earnings dashboard with daily/weekly totals.",
        language: "dart",
        code: `// lib/features/driver/screens/earnings_screen.dart
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';

class EarningsScreen extends StatelessWidget {
  const EarningsScreen({super.key});

  Future<List<OrderModel>> _fetchCompletedOrders() async {
    final uid = FirebaseAuth.instance.currentUser!.uid;
    final snap = await FirebaseFirestore.instance
        .collection('orders')
        .where('driverId', isEqualTo: uid)
        .where('status', isEqualTo: 'completed')
        .orderBy('completedAt', descending: true)
        .get();
    return snap.docs
        .map((d) => OrderModel.fromMap(d.id, d.data()))
        .toList();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Earnings')),
      body: FutureBuilder<List<OrderModel>>(
        future: _fetchCompletedOrders(),
        builder: (context, snap) {
          if (snap.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snap.hasError) {
            return Center(child: Text('Error: \${snap.error}'));
          }
          final orders = snap.data ?? [];

          // Calculate stats
          final totalEarnings = orders.fold(
              0.0, (sum, o) => sum + o.commission);
          final totalCollections = orders.fold(
              0.0, (sum, o) => sum + o.totalAmount);
          final now = DateTime.now();
          final todayEarnings = orders
              .where((o) =>
                  o.completedAt != null &&
                  o.completedAt!.day == now.day &&
                  o.completedAt!.month == now.month)
              .fold(0.0, (sum, o) => sum + o.commission);

          return SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                // Stats Cards
                Row(
                  children: [
                    Expanded(
                      child: _StatCard(
                        label: "Today's Earnings",
                        value: '\${todayEarnings.toStringAsFixed(0)} EGP',
                        icon: Icons.today_outlined,
                        color: AppColors.primary,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _StatCard(
                        label: 'Total Earnings',
                        value: '\${totalEarnings.toStringAsFixed(0)} EGP',
                        icon: Icons.account_balance_wallet_outlined,
                        color: AppColors.success,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: _StatCard(
                        label: 'Total Collections',
                        value: '\${totalCollections.toStringAsFixed(0)} EGP',
                        icon: Icons.recycling,
                        color: AppColors.warning,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: _StatCard(
                        label: 'Completed Jobs',
                        value: orders.length.toString(),
                        icon: Icons.check_circle_outline,
                        color: AppColors.primaryDark,
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 24),

                // Orders list
                const Align(
                  alignment: Alignment.centerLeft,
                  child: Text('Completed Orders',
                      style: TextStyle(
                          fontWeight: FontWeight.bold, fontSize: 16)),
                ),
                const SizedBox(height: 12),

                if (orders.isEmpty)
                  const Padding(
                    padding: EdgeInsets.all(32),
                    child: Text('No completed orders yet',
                        style: TextStyle(color: AppColors.grey)),
                  )
                else
                  ...orders.map((order) => Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: ListTile(
                      leading: const CircleAvatar(
                        backgroundColor: AppColors.primaryLight,
                        child: Icon(Icons.recycling, color: Colors.white, size: 18),
                      ),
                      title: Text(order.pickupAddress,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis),
                      subtitle: Text(
                        order.completedAt != null
                            ? '\${order.completedAt!.day}/\${order.completedAt!.month}/\${order.completedAt!.year}'
                            : 'N/A',
                        style: const TextStyle(color: AppColors.grey, fontSize: 12),
                      ),
                      trailing: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            '\${order.commission.toStringAsFixed(0)} EGP',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                color: AppColors.primary),
                          ),
                          const Text('your share',
                              style: TextStyle(
                                  fontSize: 11, color: AppColors.grey)),
                        ],
                      ),
                    ),
                  )),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String label, value;
  final IconData icon;
  final Color color;
  const _StatCard({
    required this.label, required this.value,
    required this.icon, required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: color.withOpacity(0.08),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withOpacity(0.2)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 24),
          const SizedBox(height: 10),
          Text(value,
              style: TextStyle(
                  color: color,
                  fontWeight: FontWeight.bold,
                  fontSize: 20)),
          const SizedBox(height: 4),
          Text(label,
              style: const TextStyle(
                  color: AppColors.grey, fontSize: 12)),
        ],
      ),
    );
  }
}`,
      },
      {
        title: "order_history_screen.dart",
        description: "Client's past and active orders list.",
        language: "dart",
        code: `// lib/features/client/screens/order_history_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';
import '../../../repositories/orders_repository.dart';

final clientOrdersProvider =
    StreamProvider.family<List<OrderModel>, String>((ref, clientId) {
  return OrdersRepository().watchClientOrders(clientId);
});

class OrderHistoryScreen extends ConsumerWidget {
  const OrderHistoryScreen({super.key});

  static const _statusColors = {
    'pending': AppColors.warning,
    'accepted': AppColors.primary,
    'on_the_way': AppColors.primary,
    'arrived': AppColors.primaryDark,
    'weighing': AppColors.primaryDark,
    'completed': AppColors.success,
  };

  static const _statusLabels = {
    'pending': 'Pending',
    'accepted': 'Accepted',
    'on_the_way': 'On the Way',
    'arrived': 'Arrived',
    'weighing': 'Weighing',
    'completed': 'Completed',
  };

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final uid = FirebaseAuth.instance.currentUser!.uid;
    final ordersAsync = ref.watch(clientOrdersProvider(uid));

    return Scaffold(
      appBar: AppBar(title: const Text('Order History')),
      body: ordersAsync.when(
        data: (orders) {
          if (orders.isEmpty) {
            return Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.history, size: 64,
                      color: AppColors.grey.withOpacity(0.4)),
                  const SizedBox(height: 16),
                  const Text('No orders yet',
                      style: TextStyle(color: AppColors.grey, fontSize: 16)),
                ],
              ),
            );
          }
          return ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: orders.length,
            itemBuilder: (ctx, i) {
              final order = orders[i];
              final color = _statusColors[order.status] ?? AppColors.grey;
              final label = _statusLabels[order.status] ?? order.status;
              final isActive = order.status != 'completed';
              return Card(
                margin: const EdgeInsets.only(bottom: 12),
                child: ListTile(
                  contentPadding: const EdgeInsets.all(16),
                  leading: Container(
                    width: 48, height: 48,
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.12),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(
                      isActive ? Icons.local_shipping_outlined : Icons.check_circle,
                      color: color, size: 24),
                  ),
                  title: Text(
                    order.pickupAddress,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                  subtitle: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const SizedBox(height: 4),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 8, vertical: 3),
                        decoration: BoxDecoration(
                          color: color.withOpacity(0.12),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(label,
                            style: TextStyle(
                                color: color,
                                fontSize: 11,
                                fontWeight: FontWeight.w600)),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '\${order.createdAt.day}/\${order.createdAt.month}/\${order.createdAt.year}',
                        style: const TextStyle(
                            color: AppColors.grey, fontSize: 12),
                      ),
                    ],
                  ),
                  trailing: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        order.netAmount > 0
                            ? '\${order.netAmount.toStringAsFixed(0)} EGP'
                            : '...',
                        style: const TextStyle(
                            fontWeight: FontWeight.bold,
                            color: AppColors.primary,
                            fontSize: 16),
                      ),
                      if (isActive)
                        TextButton(
                          onPressed: () =>
                              context.push('/tracking/\${order.id}'),
                          style: TextButton.styleFrom(
                            padding: EdgeInsets.zero,
                            minimumSize: Size.zero,
                          ),
                          child: const Text('Track',
                              style: TextStyle(fontSize: 12)),
                        ),
                    ],
                  ),
                ),
              );
            },
          );
        },
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: \$e')),
      ),
    );
  }
}`,
      },
    ],
  },
  {
    id: 11,
    title: "Phase 11 — Cloud Functions",
    emoji: "☁️",
    color: "#f59e0b",
    description: "Firebase Cloud Functions for notifications and order matching",
    steps: [
      {
        title: "Setup Cloud Functions",
        description: "Initialize Firebase Cloud Functions in your project.",
        language: "bash",
        code: `# Install Firebase CLI (if not already)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize functions in your Flutter project root
firebase init functions
# Choose: JavaScript (easier for beginners)
# Install dependencies: Yes

# Your functions folder structure:
functions/
├── index.js       ← All your functions go here
├── package.json
└── node_modules/`,
      },
      {
        title: "index.js — All Cloud Functions",
        description: "Order notifications, driver matching, and receipt calculation.",
        language: "javascript",
        code: `// functions/index.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

const db = admin.firestore();

// ─────────────────────────────────────────────────
// 1. When a new order is created → notify nearby drivers
// ─────────────────────────────────────────────────
exports.onOrderCreated = functions.firestore
  .document("orders/{orderId}")
  .onCreate(async (snap, context) => {
    const order = snap.data();
    if (order.status !== "pending") return null;

    // Get all online drivers
    const driversSnap = await db.collection("users")
      .where("role", "==", "driver")
      .where("isOnline", "==", true)
      .get();

    if (driversSnap.empty) {
      console.log("No online drivers found");
      return null;
    }

    // Collect FCM tokens
    const tokens = [];
    driversSnap.forEach(doc => {
      const driver = doc.data();
      if (driver.fcmToken) tokens.push(driver.fcmToken);
    });

    if (tokens.length === 0) return null;

    // Send FCM notification
    const message = {
      notification: {
        title: "New Pickup Request! 📦",
        body: \`Pickup at \${order.pickupAddress || "nearby location"}\`,
      },
      data: {
        type: "new_order",
        orderId: context.params.orderId,
      },
      tokens: tokens,
    };

    const response = await admin.messaging().sendEachForMulticast(message);
    console.log(\`Sent to \${response.successCount} drivers\`);
    return null;
  });

// ─────────────────────────────────────────────────
// 2. When order status changes → notify client
// ─────────────────────────────────────────────────
exports.onOrderStatusUpdated = functions.firestore
  .document("orders/{orderId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    if (before.status === after.status) return null;

    const statusMessages = {
      accepted:  { title: "Driver Found! ✅", body: "A Sareeh driver accepted your request" },
      on_the_way:{ title: "Driver On the Way 🚛", body: "Your driver is heading to you" },
      arrived:   { title: "Driver Arrived 📍", body: "Your Sareeh driver has arrived" },
      weighing:  { title: "Weighing Items ⚖️", body: "Driver is weighing your waste" },
      receipt_generated: { title: "Receipt Ready 🧾", body: "Check your receipt and confirm payment" },
      completed: { title: "Payment Received 🎉", body: "Your order is complete!" },
    };

    const msg = statusMessages[after.status];
    if (!msg) return null;

    // Get client's FCM token
    const clientDoc = await db.collection("users").doc(after.clientId).get();
    const fcmToken = clientDoc.data()?.fcmToken;
    if (!fcmToken) return null;

    await admin.messaging().send({
      notification: msg,
      data: {
        type: "status_update",
        orderId: context.params.orderId,
        status: after.status,
      },
      token: fcmToken,
    });

    // Also save to notifications collection
    await db.collection("notifications").add({
      userId: after.clientId,
      title: msg.title,
      body: msg.body,
      isRead: false,
      orderId: context.params.orderId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return null;
  });

// ─────────────────────────────────────────────────
// 3. Secure server-side receipt calculation
// ─────────────────────────────────────────────────
exports.calculateReceipt = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Login required");
  }

  const { orderId, actualItems } = data;
  if (!orderId || !actualItems) {
    throw new functions.https.HttpsError("invalid-argument", "Missing data");
  }

  // Get commission rate from Firestore (so admin can change it)
  const configDoc = await db.collection("config").doc("platform").get();
  const commissionRate = configDoc.data()?.commissionRate ?? 0.10;

  // Recalculate everything server-side
  let totalAmount = 0;
  const recalculated = actualItems.map(item => {
    const subtotal = item.weight * item.pricePerKg;
    totalAmount += subtotal;
    return { ...item, subtotal };
  });

  const commission = totalAmount * commissionRate;
  const netAmount = totalAmount - commission;

  // Update order in Firestore
  await db.collection("orders").doc(orderId).update({
    actualItems: recalculated,
    totalAmount,
    commission,
    netAmount,
    status: "receipt_generated",
  });

  return { totalAmount, commission, netAmount, commissionRate };
});

// ─────────────────────────────────────────────────
// 4. Deploy command
// ─────────────────────────────────────────────────
// firebase deploy --only functions`,
      },
      {
        title: "Save FCM Token in Flutter",
        description: "Save each user's FCM token so they receive push notifications.",
        language: "dart",
        code: `// Add this to your app initialization (after login)
// lib/core/services/notification_service.dart

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';

class NotificationService {
  static Future<void> initialize() async {
    final messaging = FirebaseMessaging.instance;

    // Request permission
    await messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );

    // Get token and save to Firestore
    final token = await messaging.getToken();
    if (token != null) {
      await _saveToken(token);
    }

    // Handle token refresh
    messaging.onTokenRefresh.listen(_saveToken);

    // Handle foreground messages
    FirebaseMessaging.onMessage.listen((message) {
      print('Foreground message: \${message.notification?.title}');
      // TODO: Show in-app snackbar/dialog
    });
  }

  static Future<void> _saveToken(String token) async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return;
    await FirebaseFirestore.instance
        .collection('users')
        .doc(uid)
        .update({'fcmToken': token});
  }
}

// Call in main.dart after Firebase.initializeApp():
// await NotificationService.initialize();`,
      },
    ],
  },
  {
    id: 12,
    title: "Phase 12 — Final Setup",
    emoji: "🚀",
    color: "#ec4899",
    description: "Bottom navigation, config seeds, and deployment checklist",
    steps: [
      {
        title: "client_app_shell.dart — Bottom Nav",
        description: "Bottom navigation wrapper for the client app.",
        language: "dart",
        code: `// lib/features/client/screens/client_app_shell.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../core/constants/app_colors.dart';
import 'client_home_screen.dart';
import 'order_history_screen.dart';

class ClientAppShell extends StatefulWidget {
  const ClientAppShell({super.key});

  @override
  State<ClientAppShell> createState() => _ClientAppShellState();
}

class _ClientAppShellState extends State<ClientAppShell> {
  int _index = 0;

  final _screens = const [
    ClientHomeScreen(),
    OrderHistoryScreen(),
    _ProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _screens[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) => setState(() => _index = i),
        backgroundColor: AppColors.white,
        indicatorColor: AppColors.primary.withOpacity(0.12),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home, color: AppColors.primary),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.history_outlined),
            selectedIcon: Icon(Icons.history, color: AppColors.primary),
            label: 'Orders',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person, color: AppColors.primary),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}

class _ProfileScreen extends StatelessWidget {
  const _ProfileScreen();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ListTile(
            leading: const Icon(Icons.logout, color: AppColors.error),
            title: const Text('Logout',
                style: TextStyle(color: AppColors.error)),
            onTap: () async {
              // Sign out and go to login
              context.go('/login');
            },
          ),
        ],
      ),
    );
  }
}`,
      },
      {
        title: "Firestore Config Collection",
        description: "Add platform config to Firestore — controls commission rate.",
        language: "javascript",
        code: `// Add this document to Firestore manually via Firebase Console:
// Collection: "config"
// Document ID: "platform"

{
  "commissionRate": 0.10,     // 10% — change anytime
  "minOrderValue": 50,         // Minimum order in EGP
  "radiusKm": 10,             // Driver search radius
  "appVersion": "1.0.0",
  "maintenanceMode": false
}

// ─── Also add these Firestore Indexes ───
// Go to Firebase Console → Firestore → Indexes → Add Index

// Index 1: Orders by client + date
// Collection: orders
// Fields: clientId (ASC), createdAt (DESC)

// Index 2: Orders by driver + status
// Collection: orders
// Fields: driverId (ASC), status (ASC)

// Index 3: Pending orders
// Collection: orders
// Fields: status (ASC), createdAt (DESC)

// Firebase will prompt you to create these automatically
// when you first run queries — just click the link in the error`,
      },
      {
        title: "✅ Pre-Launch Checklist",
        description: "Everything to verify before publishing to stores.",
        language: "plaintext",
        code: `═══════════════════════════════════════
  SAREEH PRE-LAUNCH CHECKLIST
═══════════════════════════════════════

FIREBASE SETUP
  □ google-services.json in android/app/
  □ GoogleService-Info.plist in ios/Runner/
  □ Firebase Auth → Phone Auth enabled
  □ Firestore created in production mode
  □ Security Rules deployed (Phase 6)
  □ Firestore indexes created
  □ Cloud Functions deployed
  □ FCM enabled

GOOGLE MAPS
  □ Maps SDK for Android enabled (Google Cloud)
  □ Maps SDK for iOS enabled
  □ API key added to AndroidManifest.xml
  □ API key added to AppDelegate.swift
  □ Billing enabled on Google Cloud project

ANDROID
  □ android/app/build.gradle:
      minSdkVersion 21
      compileSdkVersion 34
  □ AndroidManifest.xml permissions:
      ACCESS_FINE_LOCATION
      ACCESS_COARSE_LOCATION
      INTERNET
  □ Signed APK/AAB generated

IOS
  □ Info.plist location permissions added:
      NSLocationWhenInUseUsageDescription
      NSLocationAlwaysUsageDescription
  □ Minimum iOS version: 13.0
  □ Bundle ID matches Firebase

TESTING
  □ OTP login tested with real phone
  □ Client can create and track order
  □ Driver can accept and complete order
  □ Receipt calculates correctly
  □ Notifications received on both sides
  □ Firestore rules tested

CONTENT
  □ Material prices seeded in Firestore
  □ Platform config seeded in Firestore
  □ App icon created (1024x1024)
  □ Splash screen configured

═══════════════════════════════════════
  BUILD COMMANDS
═══════════════════════════════════════

# Android release
flutter build apk --release
flutter build appbundle --release

# iOS release
flutter build ipa --release

# Deploy Cloud Functions
firebase deploy --only functions

# Deploy Firestore Rules
firebase deploy --only firestore:rules`,
      },
    ],
  },
];

const languageColors = {
  dart: "#00B4AB",
  yaml: "#CB171E",
  javascript: "#F7DF1E",
  bash: "#89e051",
  plaintext: "#6B7280",
};

export default function SareehGuide2() {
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

  const goNext = () => {
    if (activeStep < phase.steps.length - 1) setActiveStep(activeStep + 1);
    else if (activePhase < phases.length - 1) { setActivePhase(activePhase + 1); setActiveStep(0); }
  };

  const goPrev = () => {
    if (activeStep > 0) setActiveStep(activeStep - 1);
    else if (activePhase > 0) { setActivePhase(activePhase - 1); setActiveStep(phases[activePhase - 1].steps.length - 1); }
  };

  const totalSteps = phases.reduce((s, p) => s + p.steps.length, 0);
  const completedSteps = phases.slice(0, activePhase).reduce((s, p) => s + p.steps.length, 0) + activeStep;
  const progress = Math.round((completedSteps / totalSteps) * 100);

  return (
    <div style={{ fontFamily: "'IBM Plex Mono','Courier New',monospace", background: "#0F1117", minHeight: "100vh", color: "#E2E8F0", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 100%)", padding: "16px 24px", borderBottom: "1px solid #ec489933", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ background: "#ec4899", borderRadius: 10, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🚀</div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#ec4899" }}>Sareeh — Part 2</div>
          <div style={{ fontSize: 11, color: "#64748b" }}>Screens · Tracking · Cloud Functions · Launch</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontSize: 11, color: "#64748b" }}>{progress}% complete</div>
          <div style={{ width: 120, height: 4, background: "#1e293b", borderRadius: 4, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: "#ec4899", borderRadius: 4, transition: "width 0.3s" }} />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <div style={{ width: 220, background: "#0d1117", borderRight: "1px solid #1e293b", padding: "12px 0", overflowY: "auto", flexShrink: 0 }}>
          {phases.map((p, i) => (
            <button key={i} onClick={() => { setActivePhase(i); setActiveStep(0); }} style={{
              width: "100%", padding: "12px 16px",
              background: i === activePhase ? "#1e293b" : "transparent",
              border: "none",
              borderLeft: i === activePhase ? `3px solid ${p.color}` : "3px solid transparent",
              color: i === activePhase ? "#f1f5f9" : "#64748b",
              textAlign: "left", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 10, fontSize: 12, transition: "all 0.15s",
            }}>
              <span style={{ fontSize: 16 }}>{p.emoji}</span>
              <div>
                <div style={{ fontWeight: i === activePhase ? 600 : 400, lineHeight: 1.3 }}>Phase {p.id}</div>
                <div style={{ fontSize: 10, color: i === activePhase ? p.color : "#475569", lineHeight: 1.3 }}>
                  {p.title.split("—")[1]?.trim()}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Main */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Phase header */}
          <div style={{ padding: "16px 24px", borderBottom: "1px solid #1e293b", background: "#0d1117" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: 20 }}>{phase.emoji}</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: phase.color }}>{phase.title}</span>
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>{phase.description}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              {phase.steps.map((s, i) => (
                <button key={i} onClick={() => setActiveStep(i)} style={{
                  padding: "6px 12px", borderRadius: 6,
                  border: `1px solid ${i === activeStep ? phase.color : "#1e293b"}`,
                  background: i === activeStep ? `${phase.color}22` : "transparent",
                  color: i === activeStep ? phase.color : "#64748b",
                  fontSize: 11, cursor: "pointer", transition: "all 0.15s",
                }}>
                  {i + 1}. {s.title.replace(/^\d+\.\s+/, "").split(".dart")[0].split("(")[0].trim().substring(0, 22)}
                </button>
              ))}
            </div>
          </div>

          {/* Code */}
          <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
            <div style={{ background: "#161b22", borderRadius: 12, border: "1px solid #21262d", overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #21262d", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#1c2128" }}>
                <div>
                  <div style={{ fontWeight: 600, color: "#e6edf3", fontSize: 14 }}>{step.title}</div>
                  <div style={{ fontSize: 11, color: "#8b949e", marginTop: 2 }}>{step.description}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ padding: "3px 8px", borderRadius: 4, background: `${languageColors[step.language] || "#6b7280"}22`, color: languageColors[step.language] || "#6b7280", fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {step.language}
                  </span>
                  <button onClick={handleCopy} style={{ padding: "6px 14px", borderRadius: 6, border: "1px solid #30363d", background: copied ? "#22c55e22" : "#21262d", color: copied ? "#22c55e" : "#8b949e", fontSize: 12, cursor: "pointer", transition: "all 0.2s" }}>
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>
              <pre style={{ margin: 0, padding: "20px", overflowX: "auto", fontSize: 12.5, lineHeight: 1.7, color: "#c9d1d9", fontFamily: "'JetBrains Mono','Fira Code','IBM Plex Mono',monospace", whiteSpace: "pre" }}>
                {step.code}
              </pre>
            </div>

            {/* Nav */}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
              <button onClick={goPrev} disabled={activePhase === 0 && activeStep === 0} style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #1e293b", background: "transparent", color: "#64748b", cursor: "pointer", fontSize: 13, opacity: activePhase === 0 && activeStep === 0 ? 0.3 : 1 }}>← Previous</button>
              <div style={{ fontSize: 12, color: "#475569", alignSelf: "center" }}>
                Phase {activePhase + 1}/{phases.length} · Step {activeStep + 1}/{phase.steps.length}
              </div>
              <button onClick={goNext} disabled={activePhase === phases.length - 1 && activeStep === phase.steps.length - 1} style={{ padding: "10px 20px", borderRadius: 8, border: "none", background: phase.color, color: "#000", cursor: "pointer", fontSize: 13, fontWeight: 600, opacity: activePhase === phases.length - 1 && activeStep === phase.steps.length - 1 ? 0.3 : 1 }}>
                {activePhase === phases.length - 1 && activeStep === phase.steps.length - 1 ? "✅ Done!" : "Next →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
