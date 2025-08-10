interface ProfileSetupFooterProps {
  className?: string;
}

export function ProfileSetupFooter({ className = '' }: ProfileSetupFooterProps) {
  return (
    <div className={`mt-6 text-center ${className}`}>
      <p className="text-xs text-gray-500">
        Your profile information is stored locally and securely
      </p>
    </div>
  );
} 