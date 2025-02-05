# # from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
# from rest_framework import serializers
# from .models import User

# # class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
# #     def validate(self, attrs):
# #         data = super().validate(attrs)
# #         data['role'] = self.user.role
# #         return data


# class UserSerializer(serializers.ModelSerializer):
#     name = serializers.SerializerMethodField(read_only=True)

#     class Meta:
#         model = User
#         fields = ['id','username', 'email', 'name', 'token',]

#     def get_name(self, obj):
#         firstname = obj.first_name
#         lastname = obj.last_name
#         name = firstname + ' ' + lastname
#         if name == '':
#             name = obj.email[:5]
#         return name

# class RegisterUserSerializer(serializers.ModelSerializer):
#     name = serializers.CharField(write_only=True)
#     class Meta:
#         model = User
#         fields = ['email', 'password', 'name']

#         def create(self, validated_data):
#             user = User.objects.create_user(
#                 username=validated_data['username'],
#                 email=validated_data['email'],
#                 name=validated_data['name'],
#                 password=validated_data['password'],
#                 role=validated_data.get('role', 'normal')
#             )
#             return user
    
    
    