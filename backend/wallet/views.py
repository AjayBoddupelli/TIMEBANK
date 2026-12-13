from rest_framework import generics, permissions
from .models import Wallet, WalletTransaction
from rest_framework import serializers


class WalletTransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WalletTransaction
        fields = [
            'id',
            'transaction_type',
            'amount',
            'description',
            'created_at'
        ]


class WalletSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    transactions = WalletTransactionSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Wallet
        fields = [
            'id',
            'username',
            'balance',
            'transactions',
            'created_at',
            'updated_at'
        ]


class WalletDetailView(generics.RetrieveAPIView):
    serializer_class = WalletSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        wallet, created = Wallet.objects.get_or_create(
            user=self.request.user
        )
        return wallet
    