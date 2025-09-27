import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { FuseAlertComponent, FuseAlertType } from '@fuse/components/alert';
import { OrangeIdAuthComponent, OrangeIdAuthError } from '../orange-id-auth.component';
import { Web3AuthService } from 'app/core/auth/web3-auth.service';

/**
 * Sample Sign-In Page demonstrating the Orange ID authentication component
 * This is a complete example showing how to integrate the component into a real sign-in page
 */
@Component({
    selector: 'app-sample-sign-in',
    standalone: true,
    templateUrl: './sample-sign-in.component.html',
    styleUrls: ['./sample-sign-in.component.scss'],
    imports: [
        CommonModule,
        RouterLink,
        FuseAlertComponent,
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        OrangeIdAuthComponent,
    ]
})
export class SampleSignInComponent implements OnInit {
    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    showAlert: boolean = false;
    isMetaMaskAvailable: boolean = false;
    isConnecting: boolean = false;

    constructor(
        private _web3AuthService: Web3AuthService,
        private _router: Router
    ) {}

    ngOnInit(): void {
        // Check if MetaMask is available
        this.isMetaMaskAvailable = this._web3AuthService.isMetaMaskAvailable();
    }

    /**
     * Handle Orange ID authentication started
     */
    onOrangeIdAuthStarted(): void {
        this.isConnecting = true;
        this.showAlert = false;
        console.log('Orange ID authentication started');
    }

    /**
     * Handle Orange ID authentication success
     */
    onOrangeIdAuthSuccess(): void {
        console.log('Orange ID authentication initiated successfully');
        // The user will be redirected to Orange ID and then back to the callback
        // The callback component will handle the rest of the authentication flow
    }

    /**
     * Handle Orange ID authentication error
     */
    onOrangeIdAuthError(error: OrangeIdAuthError): void {
        this.isConnecting = false;
        this.showErrorAlert(error.message);
        console.error('Orange ID authentication error:', error);
    }

    /**
     * Sign in with MetaMask (example of additional auth method)
     */
    signInWithMetaMask(): void {
        if (!this.isMetaMaskAvailable) {
            this.showErrorAlert(
                'MetaMask is not installed. Please install MetaMask to continue.'
            );
            return;
        }

        this.isConnecting = true;
        this.showAlert = false;

        this._web3AuthService.authenticateWithMetaMask().subscribe({
            next: (response) => {
                this.isConnecting = false;
                this.showSuccessAlert('Successfully connected with MetaMask!');
                console.log('MetaMask authentication successful:', response);
                
                // In a real app, you would handle the authentication response here
                // For this example, we'll just show a success message
            },
            error: (error) => {
                this.isConnecting = false;
                let errorMessage = 'Failed to connect with MetaMask. Please try again.';
                if (error.message?.includes('User rejected')) {
                    errorMessage = 'Connection was rejected. Please try again.';
                } else if (error.message?.includes('not installed')) {
                    errorMessage = 'MetaMask is not installed. Please install MetaMask to continue.';
                }
                this.showErrorAlert(errorMessage);
                console.error('MetaMask authentication error:', error);
            },
        });
    }

    /**
     * Show error alert
     */
    private showErrorAlert(message: string): void {
        this.alert = {
            type: 'error',
            message: message,
        };
        this.showAlert = true;
    }

    /**
     * Show success alert
     */
    private showSuccessAlert(message: string): void {
        this.alert = {
            type: 'success',
            message: message,
        };
        this.showAlert = true;
    }

    /**
     * Navigate to sign-up page (example)
     */
    navigateToSignUp(): void {
        this._router.navigate(['/examples/sign-up']);
    }

    /**
     * Navigate to home page (example)
     */
    navigateToHome(): void {
        this._router.navigate(['/home']);
    }
}
