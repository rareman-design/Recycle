import { useState } from "react";

// NOTE: All Dart string interpolations use \${} to avoid JS template literal conflicts.

const phases = [
  // ─────────────────────────────────────────────────────────────────────────
  // PHASE 13 — Driver Navigation
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 13,
    title: "Phase 13 — Driver Navigation",
    emoji: "🧭",
    color: "#f97316",
    description: "Order details screen, Google Maps navigation, and driver bottom nav shell",
    steps: [
      {
        title: "order_details_screen.dart",
        description: "Full order info with mini-map, accept button, and navigation to Google Maps.",
        language: "dart",
        code:
`// lib/features/driver/screens/order_details_screen.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/order_model.dart';
import '../../../repositories/orders_repository.dart';

class OrderDetailsScreen extends ConsumerWidget {
  final String orderId;
  const OrderDetailsScreen({super.key, required this.orderId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final orderAsync = ref.watch(orderProvider(orderId));

    return Scaffold(
      appBar: AppBar(title: const Text('Order Details')),
      body: orderAsync.when(
        data: (order) {
          if (order == null) {
            return const Center(child: Text('Order not found'));
          }

          final pickupLatLng = LatLng(
            order.pickupLocation.latitude,
            order.pickupLocation.longitude,
          );
          final estimatedTotal =
              order.estimatedItems.fold(0.0, (s, i) => s + i.subtotal);

          return Column(
            children: [
              // Mini-map preview
              SizedBox(
                height: 200,
                child: GoogleMap(
                  initialCameraPosition:
                      CameraPosition(target: pickupLatLng, zoom: 14),
                  markers: {
                    Marker(
                      markerId: const MarkerId('pickup'),
                      position: pickupLatLng,
                      icon: BitmapDescriptor.defaultMarkerWithHue(
                          BitmapDescriptor.hueGreen),
                    ),
                  },
                  zoomControlsEnabled: false,
                  scrollGesturesEnabled: false,
                  liteModeEnabled: true,
                ),
              ),

              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _InfoTile(
                        icon: Icons.location_on_outlined,
                        label: 'Pickup Address',
                        value: order.pickupAddress,
                      ),
                      if (order.notes != null && order.notes!.isNotEmpty)
                        _InfoTile(
                          icon: Icons.notes_outlined,
                          label: 'Client Notes',
                          value: order.notes!,
                        ),

                      const SizedBox(height: 20),
                      const Text('Estimated Items',
                          style: TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 15)),
                      const SizedBox(height: 10),

                      ...order.estimatedItems.map((item) => _ItemRow(
                            material: item.material,
                            detail:
                                '~\${item.weight} kg × \${item.pricePerKg.toStringAsFixed(0)} EGP/kg',
                            total:
                                '\${item.subtotal.toStringAsFixed(0)} EGP',
                          )),

                      const Divider(height: 28),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('Estimated Total',
                              style: TextStyle(
                                  fontWeight: FontWeight.bold,
                                  fontSize: 16)),
                          Text(
                            '\${estimatedTotal.toStringAsFixed(0)} EGP',
                            style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 20,
                                color: AppColors.primary),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Your share (10%): \${(estimatedTotal * 0.1).toStringAsFixed(0)} EGP',
                        style: const TextStyle(
                            color: AppColors.grey, fontSize: 13),
                      ),
                    ],
                  ),
                ),
              ),

              // Action buttons
              Container(
                padding: const EdgeInsets.all(16),
                decoration: const BoxDecoration(
                  color: AppColors.white,
                  border:
                      Border(top: BorderSide(color: Color(0xFFE5E7EB))),
                ),
                child: Column(
                  children: [
                    // Google Maps navigation
                    OutlinedButton.icon(
                      onPressed: () =>
                          _launchNavigation(pickupLatLng),
                      icon: const Icon(Icons.turn_sharp_right_outlined,
                          color: AppColors.primary),
                      label: const Text('Open Navigation',
                          style:
                              TextStyle(color: AppColors.primary)),
                      style: OutlinedButton.styleFrom(
                        minimumSize: const Size(double.infinity, 52),
                        side: const BorderSide(
                            color: AppColors.primary),
                        shape: RoundedRectangleBorder(
                            borderRadius:
                                BorderRadius.circular(12)),
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Accept or Weigh button
                    ElevatedButton(
                      onPressed: () =>
                          _handleAction(context, order),
                      child: Text(_buttonLabel(order.status)),
                    ),
                  ],
                ),
              ),
            ],
          );
        },
        loading: () =>
            const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: \$e')),
      ),
    );
  }

  String _buttonLabel(String status) {
    switch (status) {
      case 'pending':
        return 'Accept Order';
      case 'on_the_way':
        return 'I Have Arrived';
      case 'arrived':
        return 'Start Weighing';
      default:
        return 'View Receipt';
    }
  }

  Future<void> _handleAction(
      BuildContext context, OrderModel order) async {
    final uid = FirebaseAuth.instance.currentUser!.uid;

    if (order.status == 'pending') {
      final accepted =
          await OrdersRepository().acceptOrder(order.id, uid);
      if (accepted) {
        await OrdersRepository()
            .updateStatus(order.id, 'on_the_way');
        if (context.mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Order accepted!')));
        }
      } else {
        if (context.mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
              content: Text('Already taken by another driver.')));
        }
      }
    } else if (order.status == 'on_the_way') {
      await OrdersRepository().updateStatus(order.id, 'arrived');
    } else if (order.status == 'arrived') {
      if (context.mounted) {
        context.push('/weighing/\${order.id}');
      }
    } else {
      if (context.mounted) {
        context.push('/receipt/\${order.id}');
      }
    }
  }

  Future<void> _launchNavigation(LatLng pos) async {
    final uri = Uri.parse(
      'https://www.google.com/maps/dir/?api=1'
      '&destination=\${pos.latitude},\${pos.longitude}'
      '&travelmode=driving',
    );
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }
}

// ─── Reusable sub-widgets ──────────────────────────

class _InfoTile extends StatelessWidget {
  final IconData icon;
  final String label, value;
  const _InfoTile(
      {required this.icon,
      required this.label,
      required this.value});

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
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: AppColors.primary, size: 20),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label,
                    style: const TextStyle(
                        color: AppColors.grey, fontSize: 11)),
                const SizedBox(height: 2),
                Text(value,
                    style: const TextStyle(
                        fontWeight: FontWeight.w600)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _ItemRow extends StatelessWidget {
  final String material, detail, total;
  const _ItemRow(
      {required this.material,
      required this.detail,
      required this.total});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        children: [
          const Icon(Icons.recycling,
              color: AppColors.primary, size: 18),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(material,
                    style: const TextStyle(
                        fontWeight: FontWeight.w600)),
                Text(detail,
                    style: const TextStyle(
                        color: AppColors.grey, fontSize: 12)),
              ],
            ),
          ),
          Text(total,
              style: const TextStyle(
                  fontWeight: FontWeight.bold,
                  color: AppColors.primary)),
        ],
      ),
    );
  }
}`,
      },
      {
        title: "driver_app_shell.dart",
        description: "Bottom navigation for driver: Dashboard, Earnings, Profile. Uses GoRouter for logout.",
        language: "dart",
        code:
`// lib/features/driver/screens/driver_app_shell.dart
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../../core/constants/app_colors.dart';
import 'driver_dashboard_screen.dart';
import 'earnings_screen.dart';

class DriverAppShell extends ConsumerStatefulWidget {
  const DriverAppShell({super.key});

  @override
  ConsumerState<DriverAppShell> createState() =>
      _DriverAppShellState();
}

class _DriverAppShellState
    extends ConsumerState<DriverAppShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final screens = [
      const DriverDashboardScreen(),
      const EarningsScreen(),
      const _DriverProfileScreen(),
    ];

    return Scaffold(
      body: screens[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) =>
            setState(() => _index = i),
        backgroundColor: AppColors.white,
        indicatorColor:
            AppColors.primary.withOpacity(0.12),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard,
                color: AppColors.primary),
            label: 'Dashboard',
          ),
          NavigationDestination(
            icon: Icon(
                Icons.account_balance_wallet_outlined),
            selectedIcon: Icon(
                Icons.account_balance_wallet,
                color: AppColors.primary),
            label: 'Earnings',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person,
                color: AppColors.primary),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}

// ─── Driver Profile Screen ─────────────────────────

class _DriverProfileScreen extends StatelessWidget {
  const _DriverProfileScreen();

  Future<Map<String, dynamic>?> _loadProfile() async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return null;
    final doc = await FirebaseFirestore.instance
        .collection('users')
        .doc(uid)
        .get();
    return doc.data();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My Profile')),
      body: FutureBuilder<Map<String, dynamic>?>(
        future: _loadProfile(),
        builder: (context, snap) {
          if (snap.connectionState ==
              ConnectionState.waiting) {
            return const Center(
                child: CircularProgressIndicator());
          }

          final data = snap.data ?? {};
          final name =
              data['name'] as String? ?? 'Driver';
          final phone =
              data['phone'] as String? ?? '';
          final rating =
              (data['rating'] as num?)?.toDouble() ??
                  5.0;
          final vehicle =
              data['vehicleType'] as String? ??
                  'Not set';
          final isVerified =
              data['isVerified'] as bool? ?? false;

          return ListView(
            padding: const EdgeInsets.all(20),
            children: [
              // Avatar + name
              Center(
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 44,
                      backgroundColor:
                          AppColors.primaryLight,
                      child: Text(
                        name[0].toUpperCase(),
                        style: const TextStyle(
                            color: Colors.white,
                            fontSize: 36,
                            fontWeight:
                                FontWeight.bold),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(name,
                        style: const TextStyle(
                            fontSize: 20,
                            fontWeight:
                                FontWeight.bold)),
                    Text(phone,
                        style: const TextStyle(
                            color: AppColors.grey)),
                    const SizedBox(height: 8),
                    // Rating badge
                    Container(
                      padding:
                          const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 6),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFEF3C7),
                        borderRadius:
                            BorderRadius.circular(20),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.star_rounded,
                              color: Color(0xFFF59E0B),
                              size: 18),
                          const SizedBox(width: 4),
                          Text(
                            rating.toStringAsFixed(1),
                            style: const TextStyle(
                                fontWeight:
                                    FontWeight.bold,
                                color:
                                    Color(0xFF92400E)),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 6),
                    if (isVerified)
                      const Chip(
                        label: Text('Verified Driver',
                            style: TextStyle(
                                color: AppColors
                                    .primary,
                                fontSize: 12)),
                        backgroundColor: Color(
                            0xFFDCFCE7),
                        side: BorderSide.none,
                      ),
                  ],
                ),
              ),
              const SizedBox(height: 28),
              const Divider(),

              ListTile(
                leading: const Icon(
                    Icons.local_shipping_outlined,
                    color: AppColors.primary),
                title: const Text('Vehicle Type'),
                subtitle: Text(vehicle),
              ),
              const Divider(),

              ListTile(
                leading: const Icon(Icons.logout,
                    color: AppColors.error),
                title: const Text('Logout',
                    style: TextStyle(
                        color: AppColors.error)),
                onTap: () async {
                  await FirebaseAuth.instance
                      .signOut();
                  if (context.mounted) {
                    context.go('/login');
                  }
                },
              ),
            ],
          );
        },
      ),
    );
  }
}`,
      },
      {
        title: "client_app_shell.dart",
        description: "Bottom navigation for client: Home, Orders, Profile. Matches the GoRouter setup.",
        language: "dart",
        code:
`// lib/features/client/screens/client_app_shell.dart
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../../core/constants/app_colors.dart';
import 'client_home_screen.dart';
import 'order_history_screen.dart';

class ClientAppShell extends StatefulWidget {
  const ClientAppShell({super.key});

  @override
  State<ClientAppShell> createState() =>
      _ClientAppShellState();
}

class _ClientAppShellState
    extends State<ClientAppShell> {
  int _index = 0;

  final _screens = const [
    ClientHomeScreen(),
    OrderHistoryScreen(),
    _ClientProfileScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: _screens[_index],
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (i) =>
            setState(() => _index = i),
        backgroundColor: AppColors.white,
        indicatorColor:
            AppColors.primary.withOpacity(0.12),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home,
                color: AppColors.primary),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.receipt_long_outlined),
            selectedIcon: Icon(Icons.receipt_long,
                color: AppColors.primary),
            label: 'Orders',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline),
            selectedIcon: Icon(Icons.person,
                color: AppColors.primary),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}

class _ClientProfileScreen extends StatelessWidget {
  const _ClientProfileScreen();

  Future<Map<String, dynamic>?> _loadProfile() async {
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return null;
    final doc = await FirebaseFirestore.instance
        .collection('users')
        .doc(uid)
        .get();
    return doc.data();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: FutureBuilder<Map<String, dynamic>?>(
        future: _loadProfile(),
        builder: (context, snap) {
          final data = snap.data ?? {};
          final name =
              data['name'] as String? ?? 'User';
          final phone =
              data['phone'] as String? ?? '';

          return ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Center(
                child: Column(
                  children: [
                    CircleAvatar(
                      radius: 44,
                      backgroundColor:
                          AppColors.primaryLight,
                      child: Text(
                        name.isNotEmpty
                            ? name[0].toUpperCase()
                            : 'U',
                        style: const TextStyle(
                            color: Colors.white,
                            fontSize: 36,
                            fontWeight:
                                FontWeight.bold),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(name,
                        style: const TextStyle(
                            fontSize: 20,
                            fontWeight:
                                FontWeight.bold)),
                    Text(phone,
                        style: const TextStyle(
                            color: AppColors.grey)),
                  ],
                ),
              ),
              const SizedBox(height: 32),
              const Divider(),
              ListTile(
                leading: const Icon(Icons.logout,
                    color: AppColors.error),
                title: const Text('Logout',
                    style: TextStyle(
                        color: AppColors.error)),
                onTap: () async {
                  await FirebaseAuth.instance
                      .signOut();
                  if (context.mounted) {
                    context.go('/login');
                  }
                },
              ),
            ],
          );
        },
      ),
    );
  }
}`,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PHASE 14 — Providers & Utilities
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 14,
    title: "Phase 14 — Providers & Utilities",
    emoji: "🔧",
    color: "#06b6d4",
    description: "Central Riverpod providers, commission calculator, and app helpers",
    steps: [
      {
        title: "app_providers.dart",
        description: "Single source of truth for all Riverpod providers.",
        language: "dart",
        code:
`// lib/providers/app_providers.dart
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../repositories/auth_repository.dart';
import '../repositories/orders_repository.dart';
import '../repositories/prices_repository.dart';
import '../models/user_model.dart';
import '../models/price_model.dart';
import '../models/order_model.dart';

// ── Repositories ──────────────────────────────────
final authRepositoryProvider =
    Provider<AuthRepository>((ref) => AuthRepository());

final ordersRepositoryProvider =
    Provider<OrdersRepository>((ref) => OrdersRepository());

final pricesRepositoryProvider =
    Provider<PricesRepository>((ref) => PricesRepository());

// ── Current user ──────────────────────────────────
final currentFirebaseUserProvider =
    StreamProvider<User?>((ref) {
  return FirebaseAuth.instance.authStateChanges();
});

final currentUserUidProvider = Provider<String?>((ref) {
  return ref.watch(currentFirebaseUserProvider).value?.uid;
});

final currentUserDataProvider =
    FutureProvider<UserModel?>((ref) {
  return ref.watch(authRepositoryProvider).getCurrentUser();
});

// ── Material prices ───────────────────────────────
final pricesProvider =
    StreamProvider<List<PriceModel>>((ref) {
  return ref
      .watch(pricesRepositoryProvider)
      .watchPrices();
});

// ── Orders ────────────────────────────────────────

/// Watch a single order by ID.
final orderProvider =
    StreamProvider.family<OrderModel?, String>(
        (ref, orderId) {
  return ref
      .watch(ordersRepositoryProvider)
      .watchOrder(orderId);
});

/// Watch the logged-in client's orders.
final clientOrdersProvider =
    StreamProvider.family<List<OrderModel>, String>(
        (ref, clientId) {
  return ref
      .watch(ordersRepositoryProvider)
      .watchClientOrders(clientId);
});

/// Watch all pending orders (for drivers).
final pendingOrdersProvider =
    StreamProvider<List<OrderModel>>((ref) {
  return ref
      .watch(ordersRepositoryProvider)
      .watchPendingOrders();
});

// ── Driver online toggle ──────────────────────────
class DriverOnlineNotifier extends StateNotifier<bool> {
  final String uid;

  DriverOnlineNotifier(this.uid) : super(false) {
    _loadInitialState();
  }

  Future<void> _loadInitialState() async {
    final doc = await FirebaseFirestore.instance
        .collection('users')
        .doc(uid)
        .get();
    state = doc.data()?['isOnline'] as bool? ?? false;
  }

  Future<void> setOnline(bool value) async {
    state = value;
    await FirebaseFirestore.instance
        .collection('users')
        .doc(uid)
        .update({'isOnline': value});
  }
}

final driverOnlineProvider = StateNotifierProvider<
    DriverOnlineNotifier, bool>((ref) {
  final uid = ref.watch(currentUserUidProvider) ?? '';
  return DriverOnlineNotifier(uid);
});`,
      },
      {
        title: "commission_calculator.dart",
        description: "Pure utility class for calculating totals, commission, and net amount.",
        language: "dart",
        code:
`// lib/core/utils/commission_calculator.dart

/// Calculates waste order totals server-side (Cloud Functions)
/// and client-side (for live preview in the weighing screen).
class CommissionCalculator {
  /// Default platform commission — fetched from Firestore in production.
  static const double defaultRate = 0.10;

  static CommissionResult calculate({
    required List<Map<String, dynamic>> items,
    double rate = defaultRate,
  }) {
    double total = 0.0;

    final updated = items.map((item) {
      final weight =
          (item['weight'] as num).toDouble();
      final price =
          (item['pricePerKg'] as num).toDouble();
      final sub = weight * price;
      total += sub;
      return {...item, 'subtotal': sub};
    }).toList();

    final commission = total * rate;
    final net = total - commission;

    return CommissionResult(
      items: updated,
      totalAmount: total,
      commission: commission,
      netAmount: net,
      rate: rate,
    );
  }

  static String formatEGP(double amount) =>
      '\${amount.toStringAsFixed(0)} EGP';
}

class CommissionResult {
  final List<Map<String, dynamic>> items;
  final double totalAmount;
  final double commission;
  final double netAmount;
  final double rate;

  const CommissionResult({
    required this.items,
    required this.totalAmount,
    required this.commission,
    required this.netAmount,
    required this.rate,
  });
}`,
      },
      {
        title: "helpers.dart",
        description: "Date formatting, status labels, colors, and phone validation.",
        language: "dart",
        code:
`// lib/core/utils/helpers.dart
import 'package:flutter/material.dart';
import '../constants/app_colors.dart';

class AppHelpers {
  // ── Dates ─────────────────────────────────────
  static String formatDate(DateTime dt) =>
      '\${_pad(dt.day)}/\${_pad(dt.month)}/\${dt.year}';

  static String formatDateTime(DateTime dt) {
    return '\${formatDate(dt)} \${_pad(dt.hour)}:\${_pad(dt.minute)}';
  }

  static String timeAgo(DateTime dt) {
    final diff = DateTime.now().difference(dt);
    if (diff.inMinutes < 1) return 'Just now';
    if (diff.inMinutes < 60) {
      return '\${diff.inMinutes} min ago';
    }
    if (diff.inHours < 24) {
      return '\${diff.inHours} hr ago';
    }
    return '\${diff.inDays} days ago';
  }

  static String _pad(int n) =>
      n.toString().padLeft(2, '0');

  // ── Order status ──────────────────────────────
  static String statusLabel(String status) {
    const map = {
      'pending': 'Pending',
      'accepted': 'Accepted',
      'on_the_way': 'On the Way',
      'arrived': 'Arrived',
      'weighing': 'Weighing',
      'receipt_generated': 'Receipt Ready',
      'completed': 'Completed',
    };
    return map[status] ?? status;
  }

  static Color statusColor(String status) {
    switch (status) {
      case 'pending':
        return AppColors.warning;
      case 'accepted':
      case 'on_the_way':
        return AppColors.primary;
      case 'arrived':
      case 'weighing':
        return AppColors.primaryDark;
      case 'receipt_generated':
      case 'completed':
        return AppColors.success;
      default:
        return AppColors.grey;
    }
  }

  // ── Phone ─────────────────────────────────────
  /// Converts 01XXXXXXXXX → +201XXXXXXXXX
  static String toFirebasePhone(String raw) {
    final digits = raw.replaceAll(RegExp(r'[^0-9]'), '');
    if (digits.startsWith('20')) return '+\$digits';
    if (digits.startsWith('0')) {
      return '+20\${digits.substring(1)}';
    }
    return '+20\$digits';
  }

  static bool isValidEgyptPhone(String phone) {
    final d = phone.replaceAll(RegExp(r'[^0-9]'), '');
    // Must be 11 digits starting with 010, 011, 012, 015
    return RegExp(r'^(010|011|012|015)[0-9]{8}$')
        .hasMatch(d);
  }

  // ── Currency ──────────────────────────────────
  static String egp(double amount) =>
      '\${amount.toStringAsFixed(0)} EGP';
}`,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PHASE 15 — Platform Configuration
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 15,
    title: "Phase 15 — Platform Config",
    emoji: "📱",
    color: "#22c55e",
    description: "AndroidManifest, build.gradle, iOS Info.plist, AppDelegate, and Google Maps keys",
    steps: [
      {
        title: "AndroidManifest.xml",
        description: "Full Android manifest — Maps API key, permissions, FCM, url_launcher queries.",
        language: "xml",
        code:
`<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

  <!-- ─── Permissions ──────────────────────────── -->
  <uses-permission android:name="android.permission.INTERNET"/>
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
  <uses-permission android:name="android.permission.VIBRATE"/>
  <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>

  <application
    android:label="Sareeh"
    android:name="\${applicationName}"
    android:icon="@mipmap/ic_launcher"
    android:usesCleartextTraffic="false">

    <!-- ─── Google Maps API Key ─────────────────── -->
    <!-- Get from console.cloud.google.com           -->
    <!-- Enable: Maps SDK for Android                -->
    <meta-data
      android:name="com.google.android.geo.API_KEY"
      android:value="YOUR_GOOGLE_MAPS_API_KEY"/>

    <!-- ─── Main Activity ───────────────────────── -->
    <activity
      android:name=".MainActivity"
      android:exported="true"
      android:launchMode="singleTop"
      android:theme="@style/LaunchTheme"
      android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
      android:hardwareAccelerated="true"
      android:windowSoftInputMode="adjustResize">

      <meta-data
        android:name="io.flutter.embedding.android.NormalTheme"
        android:resource="@style/NormalTheme"/>

      <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
        <category android:name="android.intent.category.LAUNCHER"/>
      </intent-filter>
    </activity>

    <!-- ─── FCM Service ─────────────────────────── -->
    <service
      android:name="com.google.firebase.messaging.FirebaseMessagingService"
      android:exported="false">
      <intent-filter>
        <action android:name="com.google.firebase.MESSAGING_EVENT"/>
      </intent-filter>
    </service>

    <meta-data
      android:name="flutterEmbedding"
      android:value="2"/>

  </application>

  <!-- ─── url_launcher: allow opening Google Maps ─ -->
  <queries>
    <intent>
      <action android:name="android.intent.action.VIEW"/>
      <data android:scheme="https"/>
    </intent>
    <intent>
      <action android:name="android.intent.action.VIEW"/>
      <data android:scheme="geo"/>
    </intent>
    <intent>
      <action android:name="android.intent.action.VIEW"/>
      <data android:scheme="tel"/>
    </intent>
  </queries>

</manifest>`,
      },
      {
        title: "android/app/build.gradle",
        description: "minSdkVersion 21 is required for Firebase and Google Maps.",
        language: "groovy",
        code:
`// android/app/build.gradle

// ── Keystore config (after you create it) ─────────
def keystorePropertiesFile = rootProject.file('key.properties')
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(
        new FileInputStream(keystorePropertiesFile))
}

android {
    namespace "com.yourcompany.sareeh"
    compileSdk flutter.compileSdkVersion
    ndkVersion flutter.ndkVersion

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_1_8
        targetCompatibility JavaVersion.VERSION_1_8
    }

    defaultConfig {
        applicationId "com.yourcompany.sareeh"
        minSdkVersion 21          // ← REQUIRED — do not lower
        targetSdkVersion flutter.targetSdkVersion
        versionCode flutterVersionCode.toInteger()
        versionName flutterVersionName
        multiDexEnabled true
    }

    signingConfigs {
        release {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile keystoreProperties['storeFile']
                ? file(keystoreProperties['storeFile'])
                : null
            storePassword keystoreProperties['storePassword']
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            shrinkResources false
        }
    }
}

dependencies {
    implementation 'com.android.support:multidex:1.0.3'
}`,
      },
      {
        title: "iOS — Info.plist keys",
        description: "Add location permission strings inside the <dict> in ios/Runner/Info.plist.",
        language: "xml",
        code:
`<!-- ios/Runner/Info.plist -->
<!-- Add these keys inside the existing <dict> tag -->

<!-- Location permissions -->
<key>NSLocationWhenInUseUsageDescription</key>
<string>Sareeh needs your location to select pickup points and show nearby drivers.</string>

<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Sareeh uses location in the background to track drivers in real-time.</string>

<key>NSLocationAlwaysUsageDescription</key>
<string>Sareeh tracks driver location for live order updates.</string>

<!-- Allow outgoing HTTPS traffic (default is fine; only add below if you see ATS errors) -->
<!-- <key>NSAppTransportSecurity</key>
<dict>
  <key>NSAllowsArbitraryLoads</key>
  <false/>
</dict> -->`,
      },
      {
        title: "iOS — AppDelegate.swift",
        description: "Register your Google Maps API key for iOS. Enable Maps SDK for iOS in Google Cloud Console.",
        language: "swift",
        code:
`// ios/Runner/AppDelegate.swift
import UIKit
import Flutter
import GoogleMaps   // ← add this

@UIApplicationMain
@objc class AppDelegate: FlutterAppDelegate {
  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions:
        [UIApplication.LaunchOptionsKey: Any]?
  ) -> Bool {

    // Register Maps API key BEFORE Flutter engine starts
    // Get key from console.cloud.google.com
    // Enable: Maps SDK for iOS
    GMSServices.provideAPIKey("YOUR_GOOGLE_MAPS_API_KEY")

    GeneratedPluginRegistrant.register(with: self)
    return super.application(
        application,
        didFinishLaunchingWithOptions: launchOptions)
  }
}`,
      },
      {
        title: "ios/Podfile",
        description: "Set minimum iOS version to 13.0 and fix common Pod issues.",
        language: "ruby",
        code:
`# ios/Podfile

# ── Minimum iOS version ──────────────────────────
platform :ios, '13.0'   # ← must be 13.0 or higher

# CocoaPods analytics opt-out
ENV['COCOAPODS_DISABLE_STATS'] = 'true'

project 'Runner', {
  'Debug' => :debug,
  'Profile' => :release,
  'Release' => :release,
}

def flutter_root
  generated_xcode_build_settings_path =
    File.expand_path(File.join('..', 'Flutter',
      'Generated.xcconfig'), __FILE__)
  unless File.exist?(generated_xcode_build_settings_path)
    raise "#{generated_xcode_build_settings_path} must exist."
  end
  File.foreach(generated_xcode_build_settings_path) do |line|
    matches = line.match(/FLUTTER_ROOT=(.*)/)
    return matches[1].strip if matches
  end
  raise "FLUTTER_ROOT not found."
end

require File.expand_path(
  File.join('packages', 'flutter_tools', 'bin',
    'podhelper'),
  flutter_root)

flutter_ios_podfile_setup

target 'Runner' do
  use_frameworks!
  use_modular_headers!
  flutter_install_all_ios_pods File.dirname(
    File.realpath(__FILE__))
end

post_install do |installer|
  installer.pods_project.targets.each do |target|
    flutter_additional_ios_build_settings(target)
    target.build_configurations.each do |config|
      config.build_settings[
        'IPHONEOS_DEPLOYMENT_TARGET'] = '13.0'
    end
  end
end`,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PHASE 16 — Admin Panel
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 16,
    title: "Phase 16 — Admin Panel",
    emoji: "👑",
    color: "#8b5cf6",
    description: "Flutter Web admin to manage prices, drivers, and platform config",
    steps: [
      {
        title: "admin_prices_screen.dart",
        description: "Admin can update any material's price in real-time. Changes reflect instantly in the app.",
        language: "dart",
        code:
`// lib/features/admin/screens/admin_prices_screen.dart
// Run this as flutter web: flutter run -d chrome

import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../../core/constants/app_colors.dart';
import '../../../models/price_model.dart';

class AdminPricesScreen extends StatelessWidget {
  const AdminPricesScreen({super.key});

  final _db = FirebaseFirestore.instance;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text('Manage Prices'),
        backgroundColor: AppColors.primaryDark,
        foregroundColor: Colors.white,
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showAddDialog(context),
        icon: const Icon(Icons.add),
        label: const Text('Add Material'),
        backgroundColor: AppColors.primary,
      ),
      body: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 640),
          child: StreamBuilder<QuerySnapshot>(
            stream: FirebaseFirestore.instance
                .collection('prices')
                .orderBy('name')
                .snapshots(),
            builder: (context, snap) {
              if (!snap.hasData) {
                return const Center(
                    child: CircularProgressIndicator());
              }
              final docs = snap.data!.docs;
              if (docs.isEmpty) {
                return const Center(
                    child: Text('No materials yet.'));
              }
              return ListView.separated(
                padding: const EdgeInsets.all(20),
                itemCount: docs.length,
                separatorBuilder: (_, __) =>
                    const SizedBox(height: 8),
                itemBuilder: (ctx, i) {
                  final price = PriceModel.fromMap(
                      docs[i].id,
                      docs[i].data()
                          as Map<String, dynamic>);
                  return Card(
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                      borderRadius:
                          BorderRadius.circular(12),
                      side: const BorderSide(
                          color: Color(0xFFE2E8F0)),
                    ),
                    child: ListTile(
                      contentPadding:
                          const EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 8),
                      leading: CircleAvatar(
                        backgroundColor:
                            AppColors.primary
                                .withOpacity(0.1),
                        child: Text(
                          price.name[0],
                          style: const TextStyle(
                              color: AppColors.primary,
                              fontWeight:
                                  FontWeight.bold),
                        ),
                      ),
                      title: Text(
                          '\${price.name} / \${price.nameAr}',
                          style: const TextStyle(
                              fontWeight:
                                  FontWeight.w600)),
                      subtitle: Text(
                          'Updated: \${_fmtDate(price.updatedAt)}',
                          style: const TextStyle(
                              fontSize: 12)),
                      trailing: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            '\${price.pricePerKg.toStringAsFixed(0)} EGP/kg',
                            style: const TextStyle(
                                color: AppColors.primary,
                                fontWeight:
                                    FontWeight.bold,
                                fontSize: 16),
                          ),
                          const SizedBox(width: 8),
                          IconButton(
                            tooltip: 'Edit price',
                            icon: const Icon(
                                Icons.edit_outlined),
                            onPressed: () =>
                                _showEditDialog(
                                    context, price),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              );
            },
          ),
        ),
      ),
    );
  }

  String _fmtDate(DateTime dt) =>
      '\${dt.day}/\${dt.month}/\${dt.year}';

  Future<void> _showEditDialog(
      BuildContext context, PriceModel price) async {
    final ctrl = TextEditingController(
        text: price.pricePerKg.toStringAsFixed(0));
    await showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: Text('Update \${price.name}'),
        content: TextField(
          controller: ctrl,
          autofocus: true,
          keyboardType: TextInputType.number,
          decoration: const InputDecoration(
            labelText: 'New price (EGP/kg)',
            suffixText: 'EGP',
          ),
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel')),
          FilledButton(
            onPressed: () async {
              final v = double.tryParse(ctrl.text);
              if (v != null && v > 0) {
                await FirebaseFirestore.instance
                    .collection('prices')
                    .doc(price.id)
                    .update({
                  'pricePerKg': v,
                  'updatedAt':
                      FieldValue.serverTimestamp(),
                });
                if (context.mounted) {
                  Navigator.pop(context);
                  ScaffoldMessenger.of(context)
                      .showSnackBar(const SnackBar(
                    content: Text('Price updated!'),
                    backgroundColor:
                        AppColors.success,
                  ));
                }
              }
            },
            child: const Text('Save'),
          ),
        ],
      ),
    );
  }

  Future<void> _showAddDialog(
      BuildContext context) async {
    final nameCtrl = TextEditingController();
    final nameArCtrl = TextEditingController();
    final priceCtrl = TextEditingController();
    await showDialog(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Add New Material'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
                controller: nameCtrl,
                decoration: const InputDecoration(
                    labelText: 'Name (English)')),
            const SizedBox(height: 8),
            TextField(
                controller: nameArCtrl,
                decoration: const InputDecoration(
                    labelText: 'Name (Arabic)')),
            const SizedBox(height: 8),
            TextField(
              controller: priceCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                  labelText: 'Price per kg (EGP)',
                  suffixText: 'EGP'),
            ),
          ],
        ),
        actions: [
          TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel')),
          FilledButton(
            onPressed: () async {
              final name = nameCtrl.text.trim();
              final nameAr = nameArCtrl.text.trim();
              final price =
                  double.tryParse(priceCtrl.text);
              if (name.isNotEmpty && price != null) {
                await FirebaseFirestore.instance
                    .collection('prices')
                    .add({
                  'name': name,
                  'nameAr': nameAr,
                  'pricePerKg': price,
                  'unit': 'KG',
                  'updatedAt':
                      FieldValue.serverTimestamp(),
                });
                if (context.mounted) {
                  Navigator.pop(context);
                }
              }
            },
            child: const Text('Add'),
          ),
        ],
      ),
    );
  }
}`,
      },
      {
        title: "admin_drivers_screen.dart",
        description: "View all drivers, toggle verification status, see online/offline state.",
        language: "dart",
        code:
`// lib/features/admin/screens/admin_drivers_screen.dart
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../../core/constants/app_colors.dart';

class AdminDriversScreen extends StatelessWidget {
  const AdminDriversScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        title: const Text('Manage Drivers'),
        backgroundColor: AppColors.primaryDark,
        foregroundColor: Colors.white,
      ),
      body: Center(
        child: ConstrainedBox(
          constraints:
              const BoxConstraints(maxWidth: 720),
          child: StreamBuilder<QuerySnapshot>(
            stream: FirebaseFirestore.instance
                .collection('users')
                .where('role', isEqualTo: 'driver')
                .snapshots(),
            builder: (context, snap) {
              if (!snap.hasData) {
                return const Center(
                    child:
                        CircularProgressIndicator());
              }
              final docs = snap.data!.docs;
              if (docs.isEmpty) {
                return const Center(
                    child: Text('No drivers yet.'));
              }
              return ListView.separated(
                padding: const EdgeInsets.all(20),
                itemCount: docs.length,
                separatorBuilder: (_, __) =>
                    const SizedBox(height: 8),
                itemBuilder: (ctx, i) {
                  final data = docs[i].data()
                      as Map<String, dynamic>;
                  final uid = docs[i].id;
                  final name = data['name']
                          as String? ??
                      'Unknown';
                  final phone = data['phone']
                          as String? ??
                      '';
                  final rating =
                      (data['rating'] as num?)
                              ?.toDouble() ??
                          5.0;
                  final isOnline =
                      data['isOnline'] as bool? ??
                          false;
                  final isVerified = data[
                          'isVerified'] as bool? ??
                      false;

                  return Card(
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                      borderRadius:
                          BorderRadius.circular(12),
                      side: const BorderSide(
                          color: Color(0xFFE2E8F0)),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(
                          16),
                      child: Row(
                        children: [
                          // Avatar
                          CircleAvatar(
                            radius: 24,
                            backgroundColor: isOnline
                                ? AppColors.success
                                : AppColors.grey,
                            child: Text(
                              name[0].toUpperCase(),
                              style: const TextStyle(
                                  color: Colors.white,
                                  fontWeight:
                                      FontWeight.bold,
                                  fontSize: 18),
                            ),
                          ),
                          const SizedBox(width: 14),

                          // Info
                          Expanded(
                            child: Column(
                              crossAxisAlignment:
                                  CrossAxisAlignment
                                      .start,
                              children: [
                                Text(name,
                                    style: const TextStyle(
                                        fontWeight:
                                            FontWeight
                                                .bold,
                                        fontSize: 15)),
                                Text(phone,
                                    style: const TextStyle(
                                        color: AppColors
                                            .grey,
                                        fontSize: 13)),
                                const SizedBox(
                                    height: 6),
                                Wrap(
                                  spacing: 6,
                                  children: [
                                    _Badge(
                                      label: isOnline
                                          ? 'Online'
                                          : 'Offline',
                                      color: isOnline
                                          ? AppColors
                                              .success
                                          : AppColors
                                              .grey,
                                    ),
                                    _Badge(
                                      label: isVerified
                                          ? 'Verified'
                                          : 'Unverified',
                                      color: isVerified
                                          ? AppColors
                                              .primary
                                          : AppColors
                                              .error,
                                    ),
                                    _Badge(
                                      label:
                                          '★ \${rating.toStringAsFixed(1)}',
                                      color:
                                          const Color(
                                              0xFFF59E0B),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),

                          // Verify toggle
                          Column(
                            children: [
                              const Text('Verified',
                                  style: TextStyle(
                                      fontSize: 11,
                                      color:
                                          AppColors
                                              .grey)),
                              Switch(
                                value: isVerified,
                                activeColor:
                                    AppColors.primary,
                                onChanged: (v) =>
                                    FirebaseFirestore
                                        .instance
                                        .collection(
                                            'users')
                                        .doc(uid)
                                        .update({
                                  'isVerified': v,
                                }),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  );
                },
              );
            },
          ),
        ),
      ),
    );
  }
}

class _Badge extends StatelessWidget {
  final String label;
  final Color color;
  const _Badge({required this.label, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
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
    );
  }
}`,
      },
      {
        title: "admin_config_screen.dart",
        description: "Admin can change the platform commission rate and minimum order value.",
        language: "dart",
        code:
`// lib/features/admin/screens/admin_config_screen.dart
import 'package:flutter/material.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import '../../../core/constants/app_colors.dart';

class AdminConfigScreen extends StatefulWidget {
  const AdminConfigScreen({super.key});

  @override
  State<AdminConfigScreen> createState() =>
      _AdminConfigScreenState();
}

class _AdminConfigScreenState
    extends State<AdminConfigScreen> {
  final _commissionCtrl = TextEditingController();
  final _minOrderCtrl = TextEditingController();
  bool _loading = true;
  bool _saving = false;

  @override
  void initState() {
    super.initState();
    _loadConfig();
  }

  Future<void> _loadConfig() async {
    final doc = await FirebaseFirestore.instance
        .collection('config')
        .doc('platform')
        .get();
    final data = doc.data() ?? {};
    final rate =
        (data['commissionRate'] as num?)
                ?.toDouble() ??
            0.10;
    final min =
        (data['minOrderValue'] as num?)
                ?.toDouble() ??
            50.0;
    _commissionCtrl.text =
        (rate * 100).toStringAsFixed(0);
    _minOrderCtrl.text = min.toStringAsFixed(0);
    setState(() => _loading = false);
  }

  Future<void> _save() async {
    setState(() => _saving = true);
    final rate = double.tryParse(
            _commissionCtrl.text) ??
        10;
    final min =
        double.tryParse(_minOrderCtrl.text) ?? 50;

    await FirebaseFirestore.instance
        .collection('config')
        .doc('platform')
        .set({
      'commissionRate': rate / 100,
      'minOrderValue': min,
      'updatedAt': FieldValue.serverTimestamp(),
    }, SetOptions(merge: true));

    setState(() => _saving = false);
    if (mounted) {
      ScaffoldMessenger.of(context)
          .showSnackBar(const SnackBar(
        content: Text('Config saved!'),
        backgroundColor: AppColors.success,
      ));
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) {
      return const Scaffold(
          body: Center(
              child: CircularProgressIndicator()));
    }
    return Scaffold(
      appBar: AppBar(
        title: const Text('Platform Config'),
        backgroundColor: AppColors.primaryDark,
        foregroundColor: Colors.white,
      ),
      body: Center(
        child: ConstrainedBox(
          constraints:
              const BoxConstraints(maxWidth: 480),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment:
                  CrossAxisAlignment.start,
              children: [
                const Text('Commission Rate',
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15)),
                const SizedBox(height: 8),
                TextField(
                  controller: _commissionCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    suffixText: '%',
                    hintText: '10',
                    helperText:
                        'Platform takes this % from each order',
                  ),
                ),
                const SizedBox(height: 24),
                const Text('Minimum Order Value',
                    style: TextStyle(
                        fontWeight: FontWeight.bold,
                        fontSize: 15)),
                const SizedBox(height: 8),
                TextField(
                  controller: _minOrderCtrl,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(
                    suffixText: 'EGP',
                    hintText: '50',
                    helperText:
                        'Orders below this are rejected',
                  ),
                ),
                const SizedBox(height: 32),
                SizedBox(
                  width: double.infinity,
                  height: 52,
                  child: FilledButton(
                    onPressed: _saving ? null : _save,
                    style: FilledButton.styleFrom(
                        backgroundColor:
                            AppColors.primary),
                    child: _saving
                        ? const CircularProgressIndicator(
                            color: Colors.white)
                        : const Text('Save Config'),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}`,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PHASE 17 — Testing
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 17,
    title: "Phase 17 — Testing",
    emoji: "🧪",
    color: "#ef4444",
    description: "8-flow manual test script and common error fixes",
    steps: [
      {
        title: "Manual Test Script",
        description: "Run all 8 flows on 2 real devices before submitting to the store.",
        language: "plaintext",
        code:
`════════════════════════════════════════════════
  SAREEH — MANUAL TEST SCRIPT (2 phones)
  Phone A = Client   |   Phone B = Driver
════════════════════════════════════════════════

SETUP
  □ Install debug build on both phones
  □ Both connected to same Firebase project
  □ Firestore prices collection seeded (Phase 6)
  □ config/platform document created

────────────────────────────────────────────────
FLOW 1 ─ AUTHENTICATION
────────────────────────────────────────────────
  □ Phone A: open app → splash → login screen
  □ Enter real Egypt number (+201XXXXXXXXX)
  □ Tap Send OTP → receive SMS within 30 sec
  □ Enter 6-digit code → OTP verified
  □ Role Selection appears
  □ Enter name → select Client → Continue
  □ Lands on Client Home with price list
  □ Force-quit app, reopen → goes directly Home
    (no login again) ✓

  □ Phone B: same flow → select Driver role
  □ Lands on Driver Dashboard ✓

────────────────────────────────────────────────
FLOW 2 ─ LIVE PRICES
────────────────────────────────────────────────
  □ Phone A: Client Home shows price list
  □ Open Firebase Console → prices collection
  □ Edit Copper price: 320 → 350
  □ Phone A updates instantly without refresh ✓

────────────────────────────────────────────────
FLOW 3 ─ ORDER CREATION
────────────────────────────────────────────────
  □ Tap "Sell Waste — Request Sareeh"
  □ Calculator screen: select Copper
  □ Price badge shows 350 EGP/kg ✓
  □ Enter weight 5 → tap Add → item appears
  □ Add Aluminum 3kg → cart shows 2 items
  □ Total = (5×350) + (3×90) = 2020 EGP ✓
  □ Tap Request Sareeh
  □ Map shows current location
  □ Tap map to move pin to another spot
  □ Add note "3rd floor, ring bell"
  □ Tap Submit → order created in Firestore
  □ Tracking screen opens ✓

────────────────────────────────────────────────
FLOW 4 ─ DRIVER RECEIVES ORDER
────────────────────────────────────────────────
  □ Phone B: toggle Online switch ON
  □ Order from Flow 3 appears in list ✓
  □ FCM push notification received ✓
  □ Tap order → Order Details screen
  □ Mini-map shows pickup pin ✓
  □ Tap Open Navigation → Google Maps opens ✓
  □ Tap Accept Order → success snackbar ✓

  □ Test duplicate lock:
    Third phone tries to accept same order
    → gets "Already taken" message ✓

────────────────────────────────────────────────
FLOW 5 ─ REAL-TIME TRACKING (Client)
────────────────────────────────────────────────
  □ Phone A: tracking screen
  □ Status shows "Accepted" after driver accepts ✓
  □ Status timeline step 2 highlighted ✓
  □ Push notification: "Driver Found!" ✓

────────────────────────────────────────────────
FLOW 6 ─ WEIGHING & RECEIPT
────────────────────────────────────────────────
  □ Phone B: tap "I Have Arrived"
  □ Phone A: status → "Arrived" ✓
  □ Phone B: tap Start Weighing
  □ Weighing screen shows estimated items
  □ Change Copper from 5 → 5.5 kg
  □ Subtotal updates: 5.5 × 350 = 1925 EGP ✓
  □ Change Aluminum from 3 → 2.8 kg
  □ New total = 1925 + (2.8×90) = 2177 EGP ✓
  □ Commission (10%) = 217.7 EGP ✓
  □ Net = 1959.3 EGP ✓
  □ Tap Generate Receipt
  □ Both phones show Receipt screen ✓

────────────────────────────────────────────────
FLOW 7 ─ COMPLETION & RATING
────────────────────────────────────────────────
  □ Phone A: Confirm & Receive Payment
  □ Order status → completed ✓
  □ Rating screen appears
  □ Tap 5 stars → label shows "Excellent"
  □ Add comment → tap Submit
  □ Saved to ratings collection ✓
  □ Driver's average rating updated ✓
  □ Order appears in History tab ✓

────────────────────────────────────────────────
FLOW 8 ─ DRIVER EARNINGS
────────────────────────────────────────────────
  □ Phone B: tap Earnings tab
  □ Completed order appears in list
  □ Driver's commission = 217.7 EGP shown ✓
  □ Total Jobs = 1 ✓
  □ Today's Earnings = 217.7 EGP ✓

════════════════════════════════════════════════
  ALL 8 FLOWS PASS → READY FOR STORE SUBMISSION
════════════════════════════════════════════════`,
      },
      {
        title: "Common Errors & Fixes",
        description: "The 8 most frequent issues encountered during Sareeh development.",
        language: "plaintext",
        code:
`══════════════════════════════════════════════
  COMMON ERRORS & HOW TO FIX THEM
══════════════════════════════════════════════

ERROR 1 ─ Google Maps shows grey/blank screen
──────────────────────────────────────────────
  Cause:  API key missing or not enabled
  Fix:
    1. Go to console.cloud.google.com
    2. Select your project
    3. Enable:
       - Maps SDK for Android
       - Maps SDK for iOS
    4. Add the key to:
       - AndroidManifest.xml (meta-data tag)
       - AppDelegate.swift (GMSServices.provideAPIKey)
    5. Check API key has no IP restrictions
       that block your device


ERROR 2 ─ OTP never arrives / auth error
──────────────────────────────────────────────
  Cause:  Too many attempts, or SHA-1 mismatch
  Fix:
    1. Use test phone numbers during dev:
       Firebase Console → Auth → Sign-in method
       → Phone → Test phone numbers
       Add: +20100000001 / code: 123456
    2. Add SHA-1 fingerprint:
       cd android && ./gradlew signingReport
       Copy SHA-1 → Firebase Console →
       Project settings → Add fingerprint


ERROR 3 ─ Firestore "permission-denied"
──────────────────────────────────────────────
  Cause:  Rules blocking the query
  Fix:
    1. Check you're logged in (auth.uid exists)
    2. Verify clientId/driverId match the uid
    3. Go to Firebase Console → Firestore →
       Rules → Rules Playground
       Simulate your query to see what fails
    4. Re-deploy rules:
       firebase deploy --only firestore:rules


ERROR 4 ─ Pending orders stream returns empty
──────────────────────────────────────────────
  Cause:  Missing composite Firestore index
  Fix:
    1. Run the app and open driver dashboard
    2. Look in Flutter debug console for error
    3. There will be a URL like:
       https://console.firebase.google.com/...
    4. Click it → index auto-creates
    5. Wait 1-2 min for index to build


ERROR 5 ─ FCM notifications not received
──────────────────────────────────────────────
  Cause:  FCM token not saved / permission denied
  Fix:
    1. Confirm NotificationService.initialize()
       is called in main() after Firebase.initializeApp()
    2. Check Firestore: users/{uid} has fcmToken field
    3. iOS: must call requestPermission() first
       and user must tap Allow
    4. Android emulator: use a real device
       (emulators often miss FCM)
    5. Check Cloud Function logs in Firebase Console


ERROR 6 ─ minSdkVersion build error
──────────────────────────────────────────────
  Cause:  Default Flutter minSdk is 16
  Fix:
    android/app/build.gradle → minSdkVersion 21


ERROR 7 ─ url_launcher can't open Google Maps
──────────────────────────────────────────────
  Cause:  Missing <queries> block in manifest
  Fix:
    Add the <queries> block from Phase 15
    to AndroidManifest.xml (outside <application>)


ERROR 8 ─ "Target of URI doesn't exist" in IDE
──────────────────────────────────────────────
  Cause:  File not created yet or wrong path
  Fix:
    1. Create the missing file
    2. Check the import path matches your
       actual folder structure exactly
    3. Run: flutter pub get
    4. Restart the Dart analysis server:
       VS Code → Cmd+Shift+P →
       "Dart: Restart Analysis Server"

══════════════════════════════════════════════`,
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PHASE 18 — Launch
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 18,
    title: "Phase 18 — Launch",
    emoji: "🚀",
    color: "#22c55e",
    description: "Sign and build release APK/AAB, .gitignore, and complete project file map",
    steps: [
      {
        title: "Build & Sign Release APK",
        description: "Generate a signed APK and App Bundle for Google Play.",
        language: "bash",
        code:
`# ═══════════════════════════════════════════
# STEP 1: Create keystore (run ONCE ever)
# ═══════════════════════════════════════════
keytool -genkey -v \\
  -keystore android/app/sareeh-release.keystore \\
  -alias sareeh \\
  -keyalg RSA \\
  -keysize 2048 \\
  -validity 10000
# Fill in prompts — save the password safely!

# ═══════════════════════════════════════════
# STEP 2: Create android/key.properties
# (DO NOT commit to Git)
# ═══════════════════════════════════════════
cat > android/key.properties << 'EOF'
storePassword=YOUR_KEYSTORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=sareeh
storeFile=sareeh-release.keystore
EOF

# ═══════════════════════════════════════════
# STEP 3: Build
# ═══════════════════════════════════════════

# APK — for direct install or beta testing
flutter build apk --release
# Output: build/app/outputs/flutter-apk/app-release.apk

# App Bundle — required for Google Play Store
flutter build appbundle --release
# Output: build/app/outputs/bundle/release/app-release.aab

# iOS (on macOS only)
flutter build ipa --release
# Output: build/ios/ipa/Sareeh.ipa

# ═══════════════════════════════════════════
# STEP 4: Deploy backend
# ═══════════════════════════════════════════
# Cloud Functions
firebase deploy --only functions

# Firestore security rules
firebase deploy --only firestore:rules

# Both at once
firebase deploy --only functions,firestore:rules

# ═══════════════════════════════════════════
# STEP 5: Test release build on device
# ═══════════════════════════════════════════
flutter install --release`,
      },
      {
        title: ".gitignore",
        description: "Protect secrets — never push API keys or keystores to GitHub.",
        language: "plaintext",
        code:
`# ─── Secrets — NEVER commit these ───────────────
android/app/*.keystore
android/app/*.jks
android/key.properties
android/app/google-services.json
ios/Runner/GoogleService-Info.plist
.env
*.env
secrets/

# ─── Flutter ──────────────────────────────────────
.dart_tool/
build/
.flutter-plugins
.flutter-plugins-dependencies
*.g.dart
*.freezed.dart

# ─── iOS ──────────────────────────────────────────
ios/Pods/
ios/.symlinks/
ios/Flutter/Flutter.framework
ios/Flutter/Flutter.podspec
.ios/

# ─── Android ──────────────────────────────────────
android/.gradle/
android/captures/
android/local.properties
android/GeneratedPluginRegistrant.java
android/app/debug/
android/app/profile/
android/app/release/

# ─── IDE ──────────────────────────────────────────
.idea/
.vscode/
*.iml
*.ipr
*.iws
.metadata

# ─── macOS ────────────────────────────────────────
.DS_Store
**/.DS_Store`,
      },
      {
        title: "Complete Project File Map",
        description: "Every file created across all 3 guides with its phase reference.",
        language: "plaintext",
        code:
`SAREEH — COMPLETE FILE MAP (All 18 Phases)
══════════════════════════════════════════════

lib/
│
├── main.dart                              [P1]
│
├── core/
│   ├── constants/
│   │   ├── app_colors.dart               [P1]
│   │   └── app_theme.dart                [P7]
│   ├── router/
│   │   └── app_router.dart               [P7]
│   ├── services/
│   │   └── notification_service.dart     [P11]
│   └── utils/
│       ├── commission_calculator.dart    [P14]
│       └── helpers.dart                  [P14]
│
├── models/
│   ├── user_model.dart                   [P2]
│   ├── price_model.dart                  [P2]
│   └── order_model.dart                  [P2]
│
├── repositories/
│   ├── auth_repository.dart              [P3]
│   ├── prices_repository.dart            [P4]
│   └── orders_repository.dart            [P4]
│
├── providers/
│   └── app_providers.dart               [P14]
│
└── features/
    │
    ├── auth/
    │   ├── screens/
    │   │   ├── splash_screen.dart        [P7]
    │   │   ├── login_screen.dart         [P3]
    │   │   └── role_selection_screen.dart[P7]
    │   └── providers/
    │       └── auth_provider.dart        [P3]
    │
    ├── client/
    │   └── screens/
    │       ├── client_app_shell.dart     [P13]
    │       ├── client_home_screen.dart   [P4]
    │       ├── waste_calculator_screen   [P8]
    │       ├── request_sareeh_screen     [P8]
    │       ├── tracking_screen.dart      [P9]
    │       ├── receipt_screen.dart       [P9]
    │       ├── order_history_screen      [P10]
    │       └── rating_screen.dart        [P9]
    │
    ├── driver/
    │   └── screens/
    │       ├── driver_app_shell.dart     [P13]
    │       ├── driver_dashboard_screen   [P5]
    │       ├── order_details_screen      [P13]
    │       ├── weighing_screen.dart      [P10]
    │       └── earnings_screen.dart      [P10]
    │
    └── admin/                   (Flutter Web)
        └── screens/
            ├── admin_prices_screen       [P16]
            ├── admin_drivers_screen      [P16]
            └── admin_config_screen       [P16]

──────────────────────────────────────────────
android/
├── app/
│   ├── build.gradle                      [P15]
│   ├── google-services.json         (Firebase)
│   ├── sareeh-release.keystore           [P18]
│   └── src/main/AndroidManifest.xml      [P15]
└── key.properties                        [P18]

ios/
├── Podfile                               [P15]
└── Runner/
    ├── AppDelegate.swift                 [P15]
    ├── Info.plist                        [P15]
    └── GoogleService-Info.plist     (Firebase)

functions/
└── index.js                              [P11]

firestore.rules                            [P6]
pubspec.yaml                               [P1]
.gitignore                                [P18]

══════════════════════════════════════════════
  ~38 Dart files · 1 JS file · Config files
══════════════════════════════════════════════

BUILD COMMANDS SUMMARY
──────────────────────
flutter pub get
flutter run                        # debug
flutter build apk --release        # Android APK
flutter build appbundle --release  # Play Store
flutter build ipa --release        # iOS (macOS)
firebase deploy --only functions
firebase deploy --only firestore:rules`,
      },
    ],
  },
];

// ─── Language badge colors ──────────────────────────────────────────────────
const LANG_COLORS = {
  dart:     { bg: "#00B4AB22", text: "#00B4AB" },
  yaml:     { bg: "#CB171E22", text: "#CB171E" },
  javascript:{ bg: "#F7DF1E22", text: "#c9a800" },
  bash:     { bg: "#89e05122", text: "#89e051" },
  xml:      { bg: "#e44b2322", text: "#e44b23" },
  swift:    { bg: "#F0513822", text: "#F05138" },
  groovy:   { bg: "#4298b822", text: "#4298b8" },
  ruby:     { bg: "#CC342D22", text: "#CC342D" },
  plaintext:{ bg: "#6B728022", text: "#9ca3af" },
};

export default function SareehPart3() {
  const [activePhase, setActivePhase] = useState(0);
  const [activeStep, setActiveStep]   = useState(0);
  const [copied, setCopied]           = useState(false);

  const phase = phases[activePhase];
  const step  = phase.steps[activeStep];
  const lang  = LANG_COLORS[step.language] || LANG_COLORS.plaintext;

  const totalSteps     = phases.reduce((s, p) => s + p.steps.length, 0);
  const doneSteps      = phases.slice(0, activePhase).reduce((s, p) => s + p.steps.length, 0) + activeStep;
  const progress       = Math.round((doneSteps / totalSteps) * 100);
  const isFirst        = activePhase === 0 && activeStep === 0;
  const isLast         = activePhase === phases.length - 1 && activeStep === phase.steps.length - 1;

  const copy = () => {
    navigator.clipboard.writeText(step.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const next = () => {
    if (activeStep < phase.steps.length - 1) { setActiveStep(s => s + 1); }
    else if (activePhase < phases.length - 1) { setActivePhase(p => p + 1); setActiveStep(0); }
  };

  const prev = () => {
    if (activeStep > 0) { setActiveStep(s => s - 1); }
    else if (activePhase > 0) {
      const newPhase = activePhase - 1;
      setActivePhase(newPhase);
      setActiveStep(phases[newPhase].steps.length - 1);
    }
  };

  return (
    <div style={{ fontFamily: "ui-monospace,'JetBrains Mono','IBM Plex Mono',monospace", background: "#0d1117", minHeight: "100vh", color: "#e6edf3", display: "flex", flexDirection: "column" }}>

      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <div style={{ background: "#161b22", borderBottom: "1px solid #30363d", padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: "#22c55e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>🚀</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, color: "#22c55e", fontSize: 15, letterSpacing: "-0.3px" }}>سريح Sareeh — Part 3 (Final)</div>
          <div style={{ fontSize: 11, color: "#6e7681", marginTop: 1 }}>Driver Nav · Admin Panel · Platform Config · Testing · Launch</div>
        </div>
        {/* Progress pill */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{ width: 100, height: 5, background: "#21262d", borderRadius: 3, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: "#22c55e", borderRadius: 3, transition: "width .3s" }} />
          </div>
          <span style={{ fontSize: 11, color: "#6e7681", width: 36, textAlign: "right" }}>{progress}%</span>
        </div>
        {/* Part links */}
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          {["P1","P2","P3"].map((p,i) => (
            <div key={i} style={{ fontSize: 10, padding: "3px 8px", borderRadius: 4, background: i === 2 ? "#22c55e22" : "#21262d", color: i === 2 ? "#22c55e" : "#6e7681", border: `1px solid ${i === 2 ? "#22c55e44" : "#30363d"}` }}>{p}</div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>

        {/* ── Sidebar ─────────────────────────────────────────────────── */}
        <div style={{ width: 210, background: "#0d1117", borderRight: "1px solid #21262d", overflowY: "auto", flexShrink: 0 }}>
          {phases.map((p, i) => {
            const active = i === activePhase;
            return (
              <button key={i} onClick={() => { setActivePhase(i); setActiveStep(0); }}
                style={{ width: "100%", padding: "11px 14px", background: active ? "#161b22" : "transparent", border: "none", borderLeft: `3px solid ${active ? p.color : "transparent"}`, color: active ? "#e6edf3" : "#6e7681", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "flex-start", gap: 9, fontSize: 12, transition: "all .15s" }}>
                <span style={{ fontSize: 15, marginTop: 1, flexShrink: 0 }}>{p.emoji}</span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: active ? 600 : 400, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Phase {p.id}</div>
                  <div style={{ fontSize: 10, color: active ? p.color : "#484f58", lineHeight: 1.3, marginTop: 1 }}>{p.title.split("—")[1]?.trim()}</div>
                </div>
              </button>
            );
          })}
          {/* All-parts summary */}
          <div style={{ margin: "12px 10px 0", padding: 10, background: "#161b22", borderRadius: 8, fontSize: 10, lineHeight: 1.7, color: "#6e7681", border: "1px solid #21262d" }}>
            <div style={{ color: "#22c55e", fontWeight: 700, marginBottom: 3 }}>All 3 Parts</div>
            <div>P1 · Setup · Auth · Models</div>
            <div>P2 · Screens · Cloud Fns</div>
            <div style={{ color: "#22c55e" }}>P3 · Nav · Admin · Launch ✓</div>
          </div>
        </div>

        {/* ── Main panel ──────────────────────────────────────────────── */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Phase header + step tabs */}
          <div style={{ padding: "14px 20px 12px", borderBottom: "1px solid #21262d", background: "#0d1117", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
              <span style={{ fontSize: 18 }}>{phase.emoji}</span>
              <span style={{ fontWeight: 700, color: phase.color, fontSize: 15 }}>{phase.title}</span>
            </div>
            <div style={{ fontSize: 11, color: "#6e7681", marginBottom: 10 }}>{phase.description}</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {phase.steps.map((s, i) => {
                const stepActive = i === activeStep;
                return (
                  <button key={i} onClick={() => setActiveStep(i)}
                    style={{ padding: "5px 11px", borderRadius: 6, border: `1px solid ${stepActive ? phase.color : "#30363d"}`, background: stepActive ? `${phase.color}18` : "transparent", color: stepActive ? phase.color : "#6e7681", fontSize: 11, cursor: "pointer", transition: "all .15s", fontFamily: "inherit" }}>
                    {i + 1}. {s.title.replace(/^\d+\.\s+/, "").replace(".dart","").replace(".xml","").replace(".swift","").split("(")[0].trim().slice(0,22)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Code area */}
          <div style={{ flex: 1, overflow: "auto", padding: 20 }}>
            <div style={{ background: "#161b22", borderRadius: 10, border: "1px solid #30363d", overflow: "hidden" }}>
              {/* Code header */}
              <div style={{ padding: "11px 16px", borderBottom: "1px solid #21262d", background: "#1c2128", display: "flex", alignItems: "flex-start", gap: 12 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: "#e6edf3", fontSize: 13, marginBottom: 2 }}>{step.title}</div>
                  <div style={{ fontSize: 11, color: "#8b949e", lineHeight: 1.4 }}>{step.description}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  <span style={{ padding: "2px 8px", borderRadius: 4, background: lang.bg, color: lang.text, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em" }}>{step.language}</span>
                  <button onClick={copy}
                    style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid #30363d", background: copied ? "#22c55e18" : "#21262d", color: copied ? "#22c55e" : "#8b949e", fontSize: 11, cursor: "pointer", transition: "all .2s", fontFamily: "inherit" }}>
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
              </div>
              {/* Code body */}
              <pre style={{ margin: 0, padding: "18px 20px", overflowX: "auto", fontSize: 12, lineHeight: 1.7, color: "#c9d1d9", fontFamily: "inherit", whiteSpace: "pre" }}>
                {step.code}
              </pre>
            </div>

            {/* Completion banner */}
            {isLast && (
              <div style={{ marginTop: 20, padding: 24, background: "linear-gradient(135deg,#052e16 0%,#14532d 100%)", borderRadius: 14, border: "1px solid #22c55e33", textAlign: "center" }}>
                <div style={{ fontSize: 44, marginBottom: 10 }}>🎉</div>
                <div style={{ color: "#22c55e", fontWeight: 700, fontSize: 20, marginBottom: 10 }}>Sareeh is complete!</div>
                <div style={{ color: "#86efac", fontSize: 13, lineHeight: 2 }}>
                  ✅ 18 phases across 3 guides &nbsp;·&nbsp; ~38 Dart files &nbsp;·&nbsp; Firebase backend<br/>
                  ✅ Google Maps live tracking &nbsp;·&nbsp; Cloud Functions &nbsp;·&nbsp; Push notifications<br/>
                  ✅ Admin panel &nbsp;·&nbsp; 8-flow test script &nbsp;·&nbsp; Signed release build<br/><br/>
                  <span style={{ color: "#4ade80", fontWeight: 700 }}>Follow Part 1 → Part 2 → Part 3 in sequence.<br/>Start with pubspec.yaml and work phase by phase.</span>
                </div>
              </div>
            )}

            {/* Prev / Next */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 18 }}>
              <button onClick={prev} disabled={isFirst}
                style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid #30363d", background: "transparent", color: "#6e7681", cursor: isFirst ? "not-allowed" : "pointer", fontSize: 13, opacity: isFirst ? .3 : 1, fontFamily: "inherit" }}>
                ← Prev
              </button>
              <span style={{ fontSize: 11, color: "#484f58" }}>
                Phase {activePhase + 1}/{phases.length} · Step {activeStep + 1}/{phase.steps.length}
              </span>
              <button onClick={next} disabled={isLast}
                style={{ padding: "9px 18px", borderRadius: 8, border: "none", background: isLast ? "#22c55e" : phase.color, color: "#000", cursor: isLast ? "default" : "pointer", fontSize: 13, fontWeight: 600, opacity: 1, fontFamily: "inherit" }}>
                {isLast ? "✅ Done!" : "Next →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
