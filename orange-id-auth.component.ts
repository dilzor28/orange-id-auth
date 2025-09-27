import { Component, EventEmitter, Input, Output, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { firstValueFrom } from 'rxjs';
import { OrangeIdService } from './orange-service/orange-id.service';
import { environment } from 'environment/environment';

export interface OrangeIdAuthOptions {
    enableWalletConnect?: boolean;
    enableAppleLogin?: boolean;
    enableGoogleLogin?: boolean;
    enableEmailLogin?: boolean;
}

export interface OrangeIdAuthError {
    message: string;
    type: 'error' | 'warning' | 'info';
}

@Component({
    selector: 'orange-id-auth',
    templateUrl: './orange-id-auth.component.html',
    styleUrls: ['./orange-id-auth.component.scss'],
    encapsulation: ViewEncapsulation.None,
    imports: [
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        MatFormFieldModule,
        MatInputModule,
        ReactiveFormsModule,
    ],
})
export class OrangeIdAuthComponent {
    @Input() authType: 'sign-in' | 'sign-up' = 'sign-in';
    @Input() showTitle: boolean = true;
    @Input() title: string = '';
    @Input() customOptions: Partial<OrangeIdAuthOptions> = {};
    @Input() disabled: boolean = false;
    
    // Orange ID Configuration inputs
    @Input() baseUrlEnvVar: string = 'ORANGE_ID_BASE_URL';
    @Input() authCallbackUrlEnvVar: string = 'ORANGE_ID_AUTH_CALLBACK_URL';
    @Input() tenantIdEnvVar: string = 'ORANGE_ID_TENANT_ID';
    @Input() subscriptionKeyEnvVar: string = 'ORANGE_ID_SUBSCRIPTION_KEY';
    @Input() walletConnectIdEnvVar: string = 'ORANGE_ID_WALLET_CONNECT_ID';
    
    @Output() authStarted = new EventEmitter<void>();
    @Output() authSuccess = new EventEmitter<void>();
    @Output() authError = new EventEmitter<OrangeIdAuthError>();

    isConnecting: boolean = false;
    showEmailForm: boolean = false;
    emailForm: FormGroup;

    constructor(
        private _orangeIdService: OrangeIdService,
        private _formBuilder: FormBuilder
    ) {
        this.emailForm = this._formBuilder.group({
            email: ['', [Validators.required, Validators.email]],
            password: ['', [Validators.required, Validators.minLength(6)]]
        });
    }

    /**
     * Get environment variable value by name
     */
    private _getEnvVar(envVarName: string): string {
        // In Angular, environment variables are typically accessed through environment files
        // For runtime environment variables, we can use a service or configuration
        // For now, we'll use a simple approach that can be extended
        return (window as any).__env?.[envVarName] || '';
    }

    /**
     * Get Orange ID configuration from environment variables with fallback to default environment
     */
    private _getOrangeIdConfig(): any {
        return {
            baseUrl: this._getEnvVar(this.baseUrlEnvVar) || environment.orangeId.baseUrl,
            authCallbackUrl: this._getEnvVar(this.authCallbackUrlEnvVar) || environment.orangeId.authCallbackUrl,
            tenantId: this._getEnvVar(this.tenantIdEnvVar) || environment.orangeId.tenantId,
            subscriptionKey: this._getEnvVar(this.subscriptionKeyEnvVar) || environment.orangeId.subscriptionKey,
            walletConnectId: this._getEnvVar(this.walletConnectIdEnvVar) || (environment.orangeId as any).walletConnectId || ''
        };
    }

    /**
     * Get the display title based on auth type
     */
    get displayTitle(): string {
        if (this.title) {
            return this.title;
        }
        return this.authType === 'sign-in' 
            ? 'Sign in with Orange ID' 
            : 'Sign up with Orange ID';
    }

    /**
     * Sign in/up with Google via Orange ID
     */
    async authenticateWithGoogle(): Promise<void> {
        await this._authenticate({
            enableWalletConnect: false,
            enableAppleLogin: false,
            enableGoogleLogin: true,
            enableEmailLogin: false,
        });
    }

    /**
     * Sign in/up with Apple via Orange ID
     */
    async authenticateWithApple(): Promise<void> {
        await this._authenticate({
            enableWalletConnect: false,
            enableAppleLogin: true,
            enableGoogleLogin: false,
            enableEmailLogin: false,
        });
    }

    /**
     * Sign in/up with Email via Orange ID
     */
    async authenticateWithEmail(): Promise<void> {
        // Show email form instead of redirecting
        this.showEmailForm = true;
    }

    /**
     * Submit email form for authentication
     */
    async submitEmailForm(): Promise<void> {
        if (this.emailForm.invalid || this.isConnecting) {
            return;
        }

        this.isConnecting = true;
        this.authStarted.emit();

        const { email, password } = this.emailForm.value;

        try {
            const isSignUp = this.authType === 'sign-up';
            await firstValueFrom(this._orangeIdService.authenticateWithEmail(email, password, isSignUp));
            this.authSuccess.emit();
        } catch (error: any) {
            this.isConnecting = false;
            const errorMessage = error.message || 'Email authentication failed. Please try again.';
            
            this.authError.emit({
                message: errorMessage,
                type: 'error'
            });
        }
    }

    /**
     * Cancel email form and go back to provider selection
     */
    cancelEmailForm(): void {
        this.showEmailForm = false;
        this.emailForm.reset();
    }

    /**
     * Common authentication method
     */
    private async _authenticate(options: OrangeIdAuthOptions): Promise<void> {
        if (this.disabled || this.isConnecting) {
            return;
        }

        this.isConnecting = true;
        this.authStarted.emit();

        try {
            // Merge custom options with provided options
            const authOptions = { ...options, ...this.customOptions };

            // Determine if this is a sign-up flow
            const isSignUp = this.authType === 'sign-up';

            // Get Orange ID configuration from environment variables
            const orangeIdConfig = this._getOrangeIdConfig();

            // Initialize Orange ID authentication with custom config (this will redirect to Orange ID)
            await this._orangeIdService.initializeWidgetWithConfig(authOptions, isSignUp, orangeIdConfig);
            
            // Note: The user will be redirected to Orange ID and then back to the callback
            // The callback component will handle the rest of the authentication flow
            // We emit success here as the authentication process has started successfully
            this.authSuccess.emit();
        } catch (error: any) {
            this.isConnecting = false;
            const errorMessage = error.message || `Failed to initiate ${this.authType}. Please try again.`;
            
            this.authError.emit({
                message: errorMessage,
                type: 'error'
            });
        }
    }
}
