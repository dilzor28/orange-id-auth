import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrangeIdAuthComponent, OrangeIdAuthError } from '../orange-id-auth.component';

/**
 * Example component demonstrating how to use the Orange ID authentication component
 * This is for documentation purposes only and should not be used in production
 */
@Component({
    selector: 'app-orange-id-example',
    standalone: true,
    templateUrl: './example-usage.component.html',
    styleUrls: ['./example-usage.component.scss'],
    imports: [CommonModule, OrangeIdAuthComponent]
})
export class OrangeIdExampleComponent {
    isConnecting = false;
    statusMessage = '';
    isError = false;
    
    customAuthOptions = {
        enableGoogleLogin: true,
        enableAppleLogin: true,
        enableEmailLogin: false,
        enableWalletConnect: false
    };

    onAuthStarted(): void {
        this.isConnecting = true;
        this.statusMessage = 'Authentication process started...';
        this.isError = false;
    }

    onAuthSuccess(): void {
        this.statusMessage = 'Authentication initiated successfully! Redirecting to Orange ID...';
        this.isError = false;
    }

    onAuthError(error: OrangeIdAuthError): void {
        this.isConnecting = false;
        this.statusMessage = `Authentication error: ${error.message}`;
        this.isError = true;
    }
}
